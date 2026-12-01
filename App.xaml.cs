using System.IO;
using System.Windows;

namespace UltraFormatter;

public partial class App : Application
{
    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        AppDomain.CurrentDomain.UnhandledException += (_, args) =>
        {
            if (args.ExceptionObject is Exception ex)
            {
                Log.Fatal(ex);
            }
        };
        DispatcherUnhandledException += (_, args) =>
        {
            Log.Fatal(args.Exception);
            MessageBox.Show(
                "Ultra Formatter hit an unexpected error.\n\n" +
                args.Exception.Message +
                "\n\nDetails were written to:\n" + Log.FilePath,
                "Ultra Formatter",
                MessageBoxButton.OK,
                MessageBoxImage.Error);
            args.Handled = true;
        };
    }
}

internal static class Log
{
    private static readonly string Dir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "UltraFormatter",
        "logs");

    public static string FilePath => Path.Combine(Dir, "app.log");

    public static void Write(string message)
    {
        try
        {
            Directory.CreateDirectory(Dir);
            File.AppendAllText(FilePath, $"[{DateTime.Now:yyyy-MM-dd HH:mm:ss}] {message}{Environment.NewLine}");
        }
        catch
        {
            // Logging must never take the app down.
        }
    }

    public static void Fatal(Exception ex)
    {
        Write("FATAL " + ex);
    }
}
