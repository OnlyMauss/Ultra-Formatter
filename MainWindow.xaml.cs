using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

namespace UltraFormatter;

public partial class MainWindow : Window
{
    private const string VirtualHost = "ultra.local";

    private readonly string _dataDir;
    private readonly string _statePath;
    private readonly string _windowStatePath;
    private readonly string _attachmentsDir;
    private readonly bool _devMode;

    private CoreWebView2Environment? _environment;
    private bool _closeConfirmed;
    private bool _closeInProgress;
    private DispatcherTimer? _closeTimer;
    private bool _maximized;
    private bool _webViewReady;

    public MainWindow()
    {
        InitializeComponent();

        var dataOverride = Environment.GetEnvironmentVariable("ULTRA_DATA_DIR");
        _dataDir = string.IsNullOrWhiteSpace(dataOverride)
            ? Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
                "UltraFormatter")
            : Path.GetFullPath(dataOverride);
        _statePath = Path.Combine(_dataDir, "state.json");
        _windowStatePath = Path.Combine(_dataDir, "window.json");
        _attachmentsDir = Path.Combine(_dataDir, "attachments");
        _devMode = Environment.GetEnvironmentVariable("ULTRA_DEVTOOLS") == "1";

        Directory.CreateDirectory(_dataDir);
        Directory.CreateDirectory(_attachmentsDir);

        LoadWindowState();
    }

    private static string AssetsDirectory => Path.Combine(AppContext.BaseDirectory, "Assets");

    private async void Window_Loaded(object sender, RoutedEventArgs e)
    {
        try
        {
            await InitializeWebViewAsync();
        }
        catch (Exception ex)
        {
            Log.Fatal(ex);
            ShowStartupError(
                "Could not start the editor engine.\n" +
                "Make sure the Microsoft Edge WebView2 Runtime is installed.\n\n" +
                ex.Message);
        }
    }

    private async Task InitializeWebViewAsync()
    {
        if (!Directory.Exists(AssetsDirectory))
        {
            throw new DirectoryNotFoundException("Application assets are missing: " + AssetsDirectory);
        }

        var webViewOverride = Environment.GetEnvironmentVariable("ULTRA_WEBVIEW_DIR");
        var userDataFolder = string.IsNullOrWhiteSpace(webViewOverride)
            ? Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "UltraFormatter",
                "WebView2")
            : Path.GetFullPath(webViewOverride);

        _environment = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
        await WebView.EnsureCoreWebView2Async(_environment);

        var core = WebView.CoreWebView2;
        core.SetVirtualHostNameToFolderMapping(
            VirtualHost,
            AssetsDirectory,
            CoreWebView2HostResourceAccessKind.Allow);

        // Local assets change when the app is updated; a stale disk cache would
        // otherwise keep serving old scripts after an upgrade.
        try
        {
            await core.Profile.ClearBrowsingDataAsync(CoreWebView2BrowsingDataKinds.DiskCache);
        }
        catch (Exception ex)
        {
            Log.Write("Could not clear the asset cache: " + ex.Message);
        }

        var settings = core.Settings;
        settings.AreDevToolsEnabled = _devMode;
        settings.AreDefaultContextMenusEnabled = true;
        settings.AreBrowserAcceleratorKeysEnabled = false;
        settings.IsStatusBarEnabled = false;
        settings.IsZoomControlEnabled = false;
        settings.IsSwipeNavigationEnabled = false;
        settings.IsPasswordAutosaveEnabled = false;
        settings.IsGeneralAutofillEnabled = false;

        WebView.DefaultBackgroundColor = System.Drawing.Color.FromArgb(255, 11, 14, 19);

        core.WebMessageReceived += Core_WebMessageReceived;
        core.NavigationStarting += Core_NavigationStarting;
        core.NavigationCompleted += Core_NavigationCompleted;
        core.NewWindowRequested += Core_NewWindowRequested;
        core.PermissionRequested += Core_PermissionRequested;
        core.ProcessFailed += Core_ProcessFailed;

        StartupStatus.Text = "Loading workspace…";
        core.Navigate($"https://{VirtualHost}/index.html");
    }

    private void Core_NavigationCompleted(object? sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (e.IsSuccess)
        {
            _webViewReady = true;
            StartupPanel.Visibility = Visibility.Collapsed;
            WebView.Visibility = Visibility.Visible;
            WebView.Focus();
        }
        else
        {
            ShowStartupError("The editor failed to load (" + e.WebErrorStatus + ").");
        }
    }

    private void Core_NavigationStarting(object? sender, CoreWebView2NavigationStartingEventArgs e)
    {
        if (e.Uri.StartsWith($"https://{VirtualHost}/", StringComparison.OrdinalIgnoreCase) ||
            e.Uri.StartsWith($"http://{VirtualHost}/", StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        e.Cancel = true;
        OpenExternalSafely(e.Uri);
    }

    private void Core_NewWindowRequested(object? sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        OpenExternalSafely(e.Uri);
    }

    private void Core_PermissionRequested(object? sender, CoreWebView2PermissionRequestedEventArgs e)
    {
        if (e.PermissionKind is CoreWebView2PermissionKind.ClipboardRead)
        {
            e.State = CoreWebView2PermissionState.Allow;
        }
    }

    private void Core_ProcessFailed(object? sender, CoreWebView2ProcessFailedEventArgs e)
    {
        Log.Write("WebView2 process failed: " + e.ProcessFailedKind + " — " + e.Reason);
    }

    private void ShowStartupError(string message)
    {
        WebView.Visibility = Visibility.Hidden;
        StartupPanel.Visibility = Visibility.Visible;
        StartupProgress.Visibility = Visibility.Collapsed;
        StartupStatus.Text = message;
        StartupStatus.TextWrapping = TextWrapping.Wrap;
        StartupStatus.MaxWidth = 560;
        StartupStatus.TextAlignment = TextAlignment.Center;
        StartupStatus.Foreground = new SolidColorBrush(Color.FromRgb(255, 150, 150));
    }

    // ---------------------------------------------------------------- messages

    private async void Core_WebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        JsonDocument doc;
        try
        {
            doc = JsonDocument.Parse(e.WebMessageAsJson);
        }
        catch
        {
            return;
        }

        using (doc)
        {
            var root = doc.RootElement;
            var type = GetString(root, "type");
            if (string.IsNullOrEmpty(type))
            {
                return;
            }

            var rid = GetInt(root, "rid");

            try
            {
                switch (type)
                {
                    case "load-state":
                        Reply(rid, new { state = ReadState() });
                        break;

                    case "save-state":
                    {
                        var state = GetString(root, "state") ?? "{}";
                        WriteAtomic(_statePath, state);
                        Reply(rid, new { saved = true });
                        break;
                    }

                    case "open-source":
                    {
                        var dlg = new OpenFileDialog
                        {
                            Title = "Open document",
                            Filter = "Documents (*.md;*.ultra.md;*.txt)|*.md;*.ultra.md;*.txt|Markdown (*.md)|*.md|Text (*.txt)|*.txt|All files (*.*)|*.*",
                            CheckFileExists = true,
                            Multiselect = false
                        };
                        SetInitialDir(dlg, GetString(root, "initialDir"));
                        if (dlg.ShowDialog(this) != true)
                        {
                            Reply(rid, new { canceled = true });
                            break;
                        }

                        var content = ReadTextFile(dlg.FileName);
                        Reply(rid, new
                        {
                            path = dlg.FileName,
                            name = Path.GetFileName(dlg.FileName),
                            content
                        });
                        break;
                    }

                    case "open-path":
                    {
                        var path = GetString(root, "path") ?? "";
                        if (!File.Exists(path))
                        {
                            throw new FileNotFoundException("The file no longer exists.");
                        }

                        Reply(rid, new
                        {
                            path,
                            name = Path.GetFileName(path),
                            content = ReadTextFile(path)
                        });
                        break;
                    }

                    case "save-source":
                    {
                        var currentPath = GetString(root, "currentPath");
                        var saveAs = GetBool(root, "saveAs");
                        string? path = null;

                        if (!saveAs && !string.IsNullOrWhiteSpace(currentPath) &&
                            Directory.Exists(Path.GetDirectoryName(currentPath)))
                        {
                            path = currentPath;
                        }
                        else
                        {
                            var dlg = new SaveFileDialog
                            {
                                Title = "Save document",
                                Filter = "Ultra document (*.md)|*.md|Markdown (*.md)|*.md|Text (*.txt)|*.txt|All files (*.*)|*.*",
                                DefaultExt = ".md",
                                AddExtension = true,
                                FileName = SanitizeFileName(GetString(root, "suggestedName") ?? "Untitled") + ".md"
                            };
                            SetInitialDir(dlg, GetString(root, "initialDir"));
                            if (dlg.ShowDialog(this) != true)
                            {
                                Reply(rid, new { canceled = true });
                                break;
                            }

                            path = dlg.FileName;
                        }

                        if (string.IsNullOrWhiteSpace(Path.GetExtension(path)))
                        {
                            path += ".md";
                        }

                        var content = GetString(root, "content") ?? "";
                        await File.WriteAllTextAsync(path, content, new UTF8Encoding(false));
                        Reply(rid, new { path, name = Path.GetFileName(path) });
                        break;
                    }

                    case "save-html":
                    {
                        var path = AskHtmlPath(root, "Export report as HTML");
                        if (path == null)
                        {
                            Reply(rid, new { canceled = true });
                            break;
                        }

                        await File.WriteAllTextAsync(path, GetString(root, "html") ?? "", new UTF8Encoding(false));
                        Reply(rid, new { path, name = Path.GetFileName(path) });
                        break;
                    }

                    case "save-pdf":
                    {
                        // Automation hook: when ULTRA_PDF_PATH is set, write there
                        // without showing a dialog. Useful for scripted exports and
                        // smoke tests; interactive use still sees the Save dialog.
                        var forcedPath = Environment.GetEnvironmentVariable("ULTRA_PDF_PATH");
                        string pdfPath;
                        if (!string.IsNullOrWhiteSpace(forcedPath))
                        {
                            pdfPath = Path.GetFullPath(forcedPath);
                            var parent = Path.GetDirectoryName(pdfPath);
                            if (!string.IsNullOrEmpty(parent))
                            {
                                Directory.CreateDirectory(parent);
                            }
                        }
                        else
                        {
                            var dlg = new SaveFileDialog
                            {
                                Title = "Export report as PDF",
                                Filter = "PDF document (*.pdf)|*.pdf",
                                DefaultExt = ".pdf",
                                AddExtension = true,
                                FileName = SanitizeFileName(GetString(root, "suggestedName") ?? "Report") + ".pdf"
                            };
                            SetInitialDir(dlg, GetString(root, "initialDir"));
                            if (dlg.ShowDialog(this) != true)
                            {
                                Reply(rid, new { canceled = true });
                                break;
                            }

                            pdfPath = dlg.FileName;
                        }

                        await RenderPdfAsync(
                            GetString(root, "html") ?? "",
                            pdfPath,
                            GetString(root, "pageSize") ?? "A4",
                            GetDouble(root, "pageWidthIn", 0),
                            GetDouble(root, "pageHeightIn", 0));
                        Reply(rid, new { path = pdfPath, name = Path.GetFileName(pdfPath) });
                        break;
                    }

                    case "import-image":
                    {
                        var result = await ImportImageAsync(root);
                        Reply(rid, result);
                        break;
                    }

                    case "load-attachments":
                    {
                        var ids = new List<string>();
                        if (root.TryGetProperty("ids", out var idsEl) && idsEl.ValueKind == JsonValueKind.Array)
                        {
                            foreach (var item in idsEl.EnumerateArray())
                            {
                                var id = item.GetString();
                                if (IsValidAttachmentId(id))
                                {
                                    ids.Add(id!);
                                }
                            }
                        }

                        var map = new Dictionary<string, string>();
                        foreach (var id in ids.Distinct(StringComparer.OrdinalIgnoreCase))
                        {
                            var data = TryReadAttachment(id);
                            if (data != null)
                            {
                                map[id] = data;
                            }
                        }

                        Reply(rid, new { attachments = map });
                        break;
                    }

                    case "prune-attachments":
                    {
                        var keep = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                        if (root.TryGetProperty("keep", out var keepEl) && keepEl.ValueKind == JsonValueKind.Array)
                        {
                            foreach (var item in keepEl.EnumerateArray())
                            {
                                var id = item.GetString();
                                if (IsValidAttachmentId(id))
                                {
                                    keep.Add(id!);
                                }
                            }
                        }

                        PruneAttachments(keep);
                        Reply(rid, new { pruned = true });
                        break;
                    }

                    case "copy-text":
                        CopyText(GetString(root, "text") ?? "");
                        Reply(rid, new { copied = true });
                        break;

                    case "open-external":
                        OpenExternalSafely(GetString(root, "url") ?? "");
                        Reply(rid, new { opened = true });
                        break;

                    case "open-file":
                    {
                        var path = GetString(root, "path") ?? "";
                        if (!File.Exists(path))
                        {
                            throw new FileNotFoundException("The file no longer exists.");
                        }

                        Process.Start(new ProcessStartInfo(path) { UseShellExecute = true });
                        Reply(rid, new { opened = true });
                        break;
                    }

                    case "reveal":
                    {
                        var path = GetString(root, "path") ?? "";
                        if (!File.Exists(path))
                        {
                            throw new FileNotFoundException("The file no longer exists.");
                        }

                        var psi = new ProcessStartInfo("explorer.exe") { UseShellExecute = true };
                        psi.ArgumentList.Add("/select,");
                        psi.ArgumentList.Add(path);
                        Process.Start(psi);
                        Reply(rid, new { opened = true });
                        break;
                    }

                    case "set-title":
                    {
                        var title = (GetString(root, "title") ?? "Untitled").Trim();
                        if (title.Length > 140)
                        {
                            title = title[..140];
                        }

                        DocTitleText.Text = title;
                        Title = title + " — Ultra Formatter";
                        DirtyDot.Visibility = GetBool(root, "dirty") ? Visibility.Visible : Visibility.Collapsed;
                        Reply(rid, new { ok = true });
                        break;
                    }

                    case "app-info":
                        Reply(rid, new
                        {
                            version = typeof(MainWindow).Assembly.GetName().Version?.ToString(3) ?? "1.0.0",
                            dataDir = _dataDir,
                            webViewVersion = _environment?.BrowserVersionString ?? "",
                            dev = _devMode
                        });
                        break;

                    case "quit":
                        Close();
                        break;

                    case "close-ready":
                        ConfirmClose();
                        break;

                    default:
                        Reply(rid, new { error = "Unknown request: " + type });
                        break;
                }
            }
            catch (Exception ex)
            {
                Log.Write($"Request '{type}' failed: {ex}");
                if (rid > 0)
                {
                    Reply(rid, new { error = ex.Message });
                }
            }
        }
    }

    private void Reply(int rid, object data)
    {
        if (rid <= 0)
        {
            return;
        }

        try
        {
            var payload = new Dictionary<string, object?>
            {
                ["type"] = "reply",
                ["rid"] = rid,
                ["ok"] = true
            };

            foreach (var property in data.GetType().GetProperties())
            {
                payload[property.Name] = property.GetValue(data);
            }

            WebView.CoreWebView2?.PostWebMessageAsJson(JsonSerializer.Serialize(payload));
        }
        catch (Exception ex)
        {
            Log.Write("Could not send reply: " + ex.Message);
        }
    }

    private void CopyText(string text)
    {
        for (var attempt = 0; attempt < 3; attempt++)
        {
            try
            {
                Clipboard.SetText(text);
                return;
            }
            catch (Exception) when (attempt < 2)
            {
                Thread.Sleep(35);
            }
        }
    }

    // ---------------------------------------------------------------- state

    private string? ReadState()
    {
        foreach (var path in new[] { _statePath, _statePath + ".bak" })
        {
            try
            {
                if (File.Exists(path))
                {
                    return File.ReadAllText(path);
                }
            }
            catch (Exception ex)
            {
                Log.Write("Could not read state: " + ex.Message);
            }
        }

        return null;
    }

    private static void WriteAtomic(string path, string content)
    {
        var dir = Path.GetDirectoryName(path);
        if (!string.IsNullOrEmpty(dir))
        {
            Directory.CreateDirectory(dir);
        }

        var temp = path + ".tmp";
        File.WriteAllText(temp, content, new UTF8Encoding(false));

        if (File.Exists(path))
        {
            File.Replace(temp, path, path + ".bak", true);
        }
        else
        {
            File.Move(temp, path);
        }
    }

    // ---------------------------------------------------------------- files

    private static string ReadTextFile(string path)
    {
        var info = new FileInfo(path);
        if (info.Length > 32 * 1024 * 1024)
        {
            throw new InvalidOperationException("That file is too large to open (limit 32 MB).");
        }

        return File.ReadAllText(path);
    }

    private static string SanitizeFileName(string name)
    {
        var invalid = Path.GetInvalidFileNameChars();
        var builder = new StringBuilder(name.Length);
        foreach (var ch in name.Trim())
        {
            builder.Append(invalid.Contains(ch) ? '-' : ch);
        }

        var result = builder.ToString().Trim('.', ' ');
        if (result.Length == 0)
        {
            return "Report";
        }

        return result.Length > 80 ? result[..80] : result;
    }

    private static void SetInitialDir(FileDialog dialog, string? dir)
    {
        try
        {
            if (!string.IsNullOrWhiteSpace(dir) && Directory.Exists(dir))
            {
                dialog.InitialDirectory = dir;
            }
        }
        catch
        {
            // Ignore a stale initial directory.
        }
    }

    private string? AskHtmlPath(JsonElement root, string title)
    {
        var dlg = new SaveFileDialog
        {
            Title = title,
            Filter = "HTML report (*.html)|*.html",
            DefaultExt = ".html",
            AddExtension = true,
            FileName = SanitizeFileName(GetString(root, "suggestedName") ?? "Report") + ".html"
        };
        SetInitialDir(dlg, GetString(root, "initialDir"));
        return dlg.ShowDialog(this) == true ? dlg.FileName : null;
    }

    // ---------------------------------------------------------------- images

    private async Task<object> ImportImageAsync(JsonElement root)
    {
        byte[]? bytes = null;
        var name = GetString(root, "name") ?? "image";

        var path = GetString(root, "path");
        if (!string.IsNullOrWhiteSpace(path))
        {
            var info = new FileInfo(path);
            if (!info.Exists)
            {
                throw new FileNotFoundException("The image could not be found.");
            }

            if (info.Length > 48 * 1024 * 1024)
            {
                throw new InvalidOperationException("That image is larger than 48 MB.");
            }

            bytes = await File.ReadAllBytesAsync(path);
            name = Path.GetFileName(path);
        }
        else
        {
            var dataUrl = GetString(root, "dataUrl");
            if (string.IsNullOrWhiteSpace(dataUrl))
            {
                var dlg = new OpenFileDialog
                {
                    Title = "Insert image",
                    Filter = "Images (*.png;*.jpg;*.jpeg;*.gif;*.bmp)|*.png;*.jpg;*.jpeg;*.gif;*.bmp|All files (*.*)|*.*",
                    CheckFileExists = true
                };
                SetInitialDir(dlg, GetString(root, "initialDir"));
                if (dlg.ShowDialog(this) != true)
                {
                    return new { canceled = true };
                }

                var info = new FileInfo(dlg.FileName);
                if (info.Length > 48 * 1024 * 1024)
                {
                    throw new InvalidOperationException("That image is larger than 48 MB.");
                }

                bytes = await File.ReadAllBytesAsync(dlg.FileName);
                name = Path.GetFileName(dlg.FileName);
            }
            else
            {
                var comma = dataUrl.IndexOf(',');
                if (comma < 0)
                {
                    throw new InvalidOperationException("That image could not be read.");
                }

                bytes = Convert.FromBase64String(dataUrl[(comma + 1)..]);
            }
        }

        return SaveImageAttachment(bytes, name);
    }

    private object SaveImageAttachment(byte[] bytes, string originalName)
    {
        if (bytes.Length > 48 * 1024 * 1024)
        {
            throw new InvalidOperationException("That image is larger than 48 MB.");
        }

        var sourceExt = Path.GetExtension(originalName).ToLowerInvariant();
        var useJpeg = sourceExt is ".jpg" or ".jpeg";
        var targetExt = useJpeg ? ".jpg" : ".png";

        BitmapFrame frame;
        using (var input = new MemoryStream(bytes))
        {
            frame = BitmapFrame.Create(input, BitmapCreateOptions.PreservePixelFormat, BitmapCacheOption.OnLoad);
        }

        var width = frame.PixelWidth;
        var height = frame.PixelHeight;
        if (width <= 0 || height <= 0)
        {
            throw new InvalidOperationException("That image has invalid dimensions.");
        }

        BitmapSource source = frame;
        const int maxDimension = 1800;
        if (Math.Max(width, height) > maxDimension)
        {
            var scale = maxDimension / (double)Math.Max(width, height);
            var scaled = new TransformedBitmap(frame, new ScaleTransform(scale, scale));
            scaled.Freeze();
            source = scaled;
            width = scaled.PixelWidth;
            height = scaled.PixelHeight;
        }

        byte[] encoded;
        using (var output = new MemoryStream())
        {
            BitmapEncoder encoder = useJpeg
                ? new JpegBitmapEncoder { QualityLevel = 86 }
                : new PngBitmapEncoder();

            encoder.Frames.Add(BitmapFrame.Create(source));
            encoder.Save(output);
            encoded = output.ToArray();
        }

        var id = Convert.ToHexString(SHA256.HashData(encoded))[..24].ToLowerInvariant();
        var target = Path.Combine(_attachmentsDir, id + targetExt);
        if (!File.Exists(target))
        {
            File.WriteAllBytes(target, encoded);
        }

        var mime = useJpeg ? "image/jpeg" : "image/png";
        var dataUrl = $"data:{mime};base64,{Convert.ToBase64String(encoded)}";
        var displayName = Path.GetFileNameWithoutExtension(originalName);
        if (string.IsNullOrWhiteSpace(displayName))
        {
            displayName = "Image";
        }

        return new
        {
            id,
            dataUrl,
            name = displayName,
            width,
            height,
            size = encoded.LongLength
        };
    }

    private string? TryReadAttachment(string id)
    {
        foreach (var ext in new[] { ".png", ".jpg", ".jpeg", ".gif", ".webp" })
        {
            var path = Path.Combine(_attachmentsDir, id + ext);
            if (!File.Exists(path))
            {
                continue;
            }

            try
            {
                var mime = ext switch
                {
                    ".png" => "image/png",
                    ".jpg" or ".jpeg" => "image/jpeg",
                    ".gif" => "image/gif",
                    ".webp" => "image/webp",
                    _ => "application/octet-stream"
                };
                var data = File.ReadAllBytes(path);
                return $"data:{mime};base64,{Convert.ToBase64String(data)}";
            }
            catch (Exception ex)
            {
                Log.Write("Could not read attachment: " + ex.Message);
            }
        }

        return null;
    }

    private void PruneAttachments(HashSet<string> keep)
    {
        try
        {
            foreach (var file in Directory.EnumerateFiles(_attachmentsDir))
            {
                var ext = Path.GetExtension(file).ToLowerInvariant();
                if (ext is not (".png" or ".jpg" or ".jpeg" or ".gif" or ".webp"))
                {
                    continue;
                }

                var id = Path.GetFileNameWithoutExtension(file);
                if (!keep.Contains(id))
                {
                    File.Delete(file);
                }
            }
        }
        catch (Exception ex)
        {
            Log.Write("Could not prune attachments: " + ex.Message);
        }
    }

    private static bool IsValidAttachmentId(string? id)
    {
        if (string.IsNullOrWhiteSpace(id) || id.Length < 8 || id.Length > 64)
        {
            return false;
        }

        return id.All(c => c is >= '0' and <= '9' or >= 'a' and <= 'f' or >= 'A' and <= 'F');
    }

    // ---------------------------------------------------------------- pdf

    private async Task RenderPdfAsync(
        string html,
        string pdfPath,
        string pageSize,
        double pageWidthIn = 0,
        double pageHeightIn = 0)
    {
        if (_environment == null)
        {
            throw new InvalidOperationException("The PDF engine is not ready yet.");
        }

        var temp = Path.Combine(Path.GetTempPath(), "ultra-format-" + Guid.NewGuid().ToString("N") + ".html");
        await File.WriteAllTextAsync(temp, html, new UTF8Encoding(false));

        var printWindow = new Window
        {
            Width = 1100,
            Height = 1500,
            Left = -30000,
            Top = -30000,
            WindowStyle = WindowStyle.None,
            ResizeMode = ResizeMode.NoResize,
            ShowInTaskbar = false,
            ShowActivated = false,
            Background = Brushes.White
        };

        var webView = new Microsoft.Web.WebView2.Wpf.WebView2();
        printWindow.Content = webView;
        printWindow.Show();

        try
        {
            await webView.EnsureCoreWebView2Async(_environment);
            var completion = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);

            void OnNavigationCompleted(object? sender, CoreWebView2NavigationCompletedEventArgs args)
            {
                completion.TrySetResult(args.IsSuccess);
            }

            webView.CoreWebView2.NavigationCompleted += OnNavigationCompleted;
            try
            {
                webView.CoreWebView2.Navigate(new Uri(temp).AbsoluteUri);
                var success = await completion.Task.WaitAsync(TimeSpan.FromSeconds(35));
                if (!success)
                {
                    throw new InvalidOperationException("The report could not be rendered for printing.");
                }

                // Wait until the export paginator reports that fonts, KaTeX and
                // page breaks are settled, then allow one more layout pass.
                var deadline = DateTime.UtcNow.AddSeconds(20);
                while (DateTime.UtcNow < deadline)
                {
                    var ready = await webView.CoreWebView2.ExecuteScriptAsync(
                        "window.__ultraPagesReady === true");
                    if (string.Equals(ready, "true", StringComparison.OrdinalIgnoreCase))
                    {
                        break;
                    }
                    await Task.Delay(150);
                }
                await Task.Delay(250);

                var printSettings = webView.CoreWebView2.Environment.CreatePrintSettings();
                printSettings.ShouldPrintBackgrounds = true;
                printSettings.Orientation = CoreWebView2PrintOrientation.Portrait;
                printSettings.MarginTop = 0;
                printSettings.MarginBottom = 0;
                printSettings.MarginLeft = 0;
                printSettings.MarginRight = 0;
                printSettings.ScaleFactor = 1.0;

                if (pageWidthIn > 1 && pageHeightIn > 1)
                {
                    printSettings.PageWidth = pageWidthIn;
                    printSettings.PageHeight = pageHeightIn;
                }
                else
                {
                    switch (pageSize?.Trim().ToUpperInvariant())
                    {
                        case "A3":
                            printSettings.PageWidth = 11.69;
                            printSettings.PageHeight = 16.54;
                            break;
                        case "A5":
                            printSettings.PageWidth = 5.83;
                            printSettings.PageHeight = 8.27;
                            break;
                        case "B5":
                            printSettings.PageWidth = 6.93;
                            printSettings.PageHeight = 9.84;
                            break;
                        case "LETTER":
                            printSettings.PageWidth = 8.5;
                            printSettings.PageHeight = 11;
                            break;
                        case "LEGAL":
                            printSettings.PageWidth = 8.5;
                            printSettings.PageHeight = 14;
                            break;
                        case "TABLOID":
                            printSettings.PageWidth = 11;
                            printSettings.PageHeight = 17;
                            break;
                        case "EXECUTIVE":
                            printSettings.PageWidth = 7.25;
                            printSettings.PageHeight = 10.5;
                            break;
                        default:
                            printSettings.PageWidth = 8.27;
                            printSettings.PageHeight = 11.69;
                            break;
                    }
                }

                var printed = await webView.CoreWebView2.PrintToPdfAsync(pdfPath, printSettings);
                if (!printed)
                {
                    throw new InvalidOperationException("The PDF could not be written. Check that the file is not open.");
                }
            }
            finally
            {
                webView.CoreWebView2.NavigationCompleted -= OnNavigationCompleted;
            }
        }
        finally
        {
            try
            {
                printWindow.Close();
            }
            catch
            {
                // Ignore teardown races.
            }

            try
            {
                File.Delete(temp);
            }
            catch
            {
                // Ignore temp cleanup failures.
            }
        }
    }

    // ---------------------------------------------------------------- close / window state

    private void ConfirmClose()
    {
        _closeTimer?.Stop();
        _closeConfirmed = true;
        // Closing can be requested from inside the window's Closing event. WPF
        // throws if Close() is called while the window is already closing, so
        // always finish on a later dispatcher turn.
        Dispatcher.BeginInvoke(new Action(() =>
        {
            if (!IsLoaded || !IsVisible)
            {
                return;
            }

            Close();
        }), DispatcherPriority.Normal);
    }

    private void Window_Closing(object? sender, CancelEventArgs e)
    {
        SaveWindowState();

        if (_closeConfirmed)
        {
            return;
        }

        if (!_webViewReady || WebView.CoreWebView2 == null)
        {
            // Nothing to flush yet; let the window close immediately instead of
            // calling Close() from inside the Closing event.
            _closeConfirmed = true;
            return;
        }

        e.Cancel = true;
        if (_closeInProgress)
        {
            return;
        }

        _closeInProgress = true;
        try
        {
            WebView.CoreWebView2.PostWebMessageAsJson("{\"type\":\"prepare-close\"}");
        }
        catch
        {
            ConfirmClose();
            return;
        }

        _closeTimer = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(2000) };
        _closeTimer.Tick += (_, _) =>
        {
            _closeTimer?.Stop();
            ConfirmClose();
        };
        _closeTimer.Start();
    }

    private void LoadWindowState()
    {
        try
        {
            if (!File.Exists(_windowStatePath))
            {
                return;
            }

            using var doc = JsonDocument.Parse(File.ReadAllText(_windowStatePath));
            var root = doc.RootElement;
            var width = GetDouble(root, "width", 1360);
            var height = GetDouble(root, "height", 880);
            var left = GetDouble(root, "left", double.NaN);
            var top = GetDouble(root, "top", double.NaN);

            if (width >= MinWidth && height >= MinHeight)
            {
                Width = width;
                Height = height;
            }

            if (!double.IsNaN(left) && !double.IsNaN(top))
            {
                var virtualLeft = SystemParameters.VirtualScreenLeft;
                var virtualTop = SystemParameters.VirtualScreenTop;
                var virtualRight = virtualLeft + SystemParameters.VirtualScreenWidth;
                var virtualBottom = virtualTop + SystemParameters.VirtualScreenHeight;

                var visible = left >= virtualLeft - 200 &&
                              top >= virtualTop - 100 &&
                              left + 240 <= virtualRight &&
                              top + 120 <= virtualBottom;

                if (visible)
                {
                    WindowStartupLocation = WindowStartupLocation.Manual;
                    Left = left;
                    Top = top;
                }
            }

            if (GetBool(root, "maximized"))
            {
                WindowState = WindowState.Maximized;
            }
        }
        catch (Exception ex)
        {
            Log.Write("Could not restore window state: " + ex.Message);
        }
    }

    private void SaveWindowState()
    {
        try
        {
            var bounds = WindowState == WindowState.Maximized ? RestoreBounds : new Rect(Left, Top, Width, Height);
            var json = JsonSerializer.Serialize(new
            {
                left = bounds.Left,
                top = bounds.Top,
                width = bounds.Width,
                height = bounds.Height,
                maximized = WindowState == WindowState.Maximized
            });
            WriteAtomic(_windowStatePath, json);
        }
        catch (Exception ex)
        {
            Log.Write("Could not save window state: " + ex.Message);
        }
    }

    private void Window_StateChanged(object? sender, EventArgs e)
    {
        _maximized = WindowState == WindowState.Maximized;
        MaximizeButton.Content = _maximized ? "\uE923" : "\uE922";
        MaximizeButton.ToolTip = _maximized ? "Restore" : "Maximize";
        TitleBar.Margin = _maximized ? new Thickness(0) : new Thickness(0);
    }

    private void TitleBar_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2)
        {
            ToggleMaximize();
            return;
        }

        if (e.ButtonState == MouseButtonState.Pressed)
        {
            try
            {
                DragMove();
            }
            catch
            {
                // DragMove can throw if the mouse was released mid-call.
            }
        }
    }

    private void ToggleMaximize()
    {
        WindowState = WindowState == WindowState.Maximized ? WindowState.Normal : WindowState.Maximized;
    }

    private void MinimizeButton_Click(object sender, RoutedEventArgs e) => WindowState = WindowState.Minimized;

    private void MaximizeButton_Click(object sender, RoutedEventArgs e) => ToggleMaximize();

    private void CloseButton_Click(object sender, RoutedEventArgs e) => Close();

    private void Window_SourceInitialized(object? sender, EventArgs e)
    {
        try
        {
            var handle = new System.Windows.Interop.WindowInteropHelper(this).Handle;
            var round = 2; // DWMWCP_ROUND
            _ = DwmSetWindowAttribute(handle, 33, ref round, sizeof(int));
            var dark = 1;
            _ = DwmSetWindowAttribute(handle, 20, ref dark, sizeof(int));
        }
        catch
        {
            // Older Windows versions simply keep square corners.
        }
    }

    [System.Runtime.InteropServices.DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

    // ---------------------------------------------------------------- json helpers

    private static string? GetString(JsonElement root, string name)
    {
        return root.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;
    }

    private static int GetInt(JsonElement root, string name)
    {
        if (!root.TryGetProperty(name, out var value))
        {
            return 0;
        }

        return value.ValueKind switch
        {
            JsonValueKind.Number => value.TryGetInt32(out var number) ? number : 0,
            JsonValueKind.String => int.TryParse(value.GetString(), out var parsed) ? parsed : 0,
            _ => 0
        };
    }

    private static double GetDouble(JsonElement root, string name, double fallback)
    {
        if (!root.TryGetProperty(name, out var value))
        {
            return fallback;
        }

        return value.ValueKind switch
        {
            JsonValueKind.Number => value.GetDouble(),
            JsonValueKind.String when double.TryParse(value.GetString(), out var parsed) => parsed,
            _ => fallback
        };
    }

    private static bool GetBool(JsonElement root, string name)
    {
        if (!root.TryGetProperty(name, out var value))
        {
            return false;
        }

        return value.ValueKind switch
        {
            JsonValueKind.True => true,
            JsonValueKind.False => false,
            JsonValueKind.Number => value.TryGetInt32(out var number) && number != 0,
            JsonValueKind.String => bool.TryParse(value.GetString(), out var parsed) && parsed,
            _ => false
        };
    }

    private static bool GetBool(JsonElement root, string name, bool fallback)
    {
        if (!root.TryGetProperty(name, out _))
        {
            return fallback;
        }

        return GetBool(root, name);
    }

    private void OpenExternalSafely(string url)
    {
        try
        {
            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri))
            {
                return;
            }

            if (uri.Scheme is "http" or "https" or "mailto")
            {
                Process.Start(new ProcessStartInfo(uri.AbsoluteUri) { UseShellExecute = true });
            }
        }
        catch (Exception ex)
        {
            Log.Write("Could not open link: " + ex.Message);
        }
    }
}
