package com.ultraformatter.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Thin Android shell around the same local web app used by the desktop build.
 * The JavaScript bridge mirrors the WPF host protocol so the UI does not need
 * an Android-specific code path.
 */
public class MainActivity extends Activity {
    private static final int REQ_OPEN = 1001;
    private static final int REQ_SAVE_SOURCE = 1002;
    private static final int REQ_SAVE_HTML = 1003;
    private static final int REQ_IMAGE = 1004;

    private WebView webView;
    private WebView printView;

    private long pendingRid = -1;
    private String pendingKind = "";
    private String pendingContent = "";
    private String pendingName = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Match the web app's dark shell and keep the system bars in sync.
        Window window = getWindow();
        window.setStatusBarColor(Color.rgb(13, 16, 22));
        window.setNavigationBarColor(Color.rgb(13, 16, 22));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(13, 16, 22));
        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(13, 16, 22));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        // The page ships a real mobile viewport, so load it 1:1 and let the
        // responsive CSS handle the phone layout instead of zooming a PC UI.
        settings.setLoadWithOverviewMode(false);
        settings.setUseWideViewPort(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.addJavascriptInterface(new Bridge(), "AndroidHost");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url != null && (url.startsWith("http://") || url.startsWith("https://"))) {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    return true;
                }
                return false;
            }
        });

        webView.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        // Let the web app close a drawer, sheet or modal first. Only leave the
        // app when it reports that it has nothing left to dismiss.
        webView.evaluateJavascript(
                "(function(){try{return window.UltraApp&&UltraApp.handleBack?UltraApp.handleBack():'exit';}"
                        + "catch(e){return 'exit';}})()",
                value -> {
                    if (value != null && value.contains("handled")) return;
                    goBackOrExit();
                });
    }

    private void goBackOrExit() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (printView != null) {
            printView.destroy();
            printView = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private final class Bridge {
        @JavascriptInterface
        public void postMessage(String json) {
            runOnUiThread(() -> handle(json));
        }
    }

    private void handle(String json) {
        JSONObject message;
        try {
            message = new JSONObject(json);
        } catch (Exception error) {
            return;
        }

        long rid = message.optLong("rid", -1);
        String type = message.optString("type", "");
        try {
            switch (type) {
                case "load-state": {
                    SharedPreferences prefs = getSharedPreferences("ultra-state", MODE_PRIVATE);
                    JSONObject payload = new JSONObject();
                    String state = prefs.getString("state", null);
                    if (state != null) payload.put("state", state);
                    reply(rid, payload);
                    break;
                }
                case "save-state": {
                    getSharedPreferences("ultra-state", MODE_PRIVATE)
                            .edit()
                            .putString("state", message.optString("state", "{}"))
                            .apply();
                    reply(rid, new JSONObject().put("saved", true));
                    break;
                }
                case "app-info": {
                    reply(rid, new JSONObject()
                            .put("version", "1.0.0")
                            .put("dataDir", getFilesDir().getAbsolutePath())
                            .put("webViewVersion", WebSettings.getDefaultUserAgent(this)));
                    break;
                }
                case "copy-text": {
                    ClipboardManager clipboard =
                            (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    clipboard.setPrimaryClip(ClipData.newPlainText("Ultra Formatter",
                            message.optString("text", "")));
                    reply(rid, new JSONObject().put("copied", true));
                    break;
                }
                case "open-external": {
                    String url = message.optString("url", "");
                    if (!url.isEmpty()) {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    }
                    reply(rid, new JSONObject().put("opened", true));
                    break;
                }
                case "set-title": {
                    setTitle(message.optString("title", "Ultra Formatter"));
                    reply(rid, new JSONObject().put("ok", true));
                    break;
                }
                case "open-source":
                    startOpenDocument(rid);
                    break;
                case "save-source":
                    startSaveDocument(rid, "source", message.optString("content", ""),
                            safeName(message.optString("suggestedName", "Document")) + ".md",
                            "text/markdown");
                    break;
                case "save-html":
                    startSaveDocument(rid, "html", message.optString("html", ""),
                            safeName(message.optString("suggestedName", "Document")) + ".html",
                            "text/html");
                    break;
                case "save-pdf":
                    printHtml(rid, message.optString("html", ""),
                            safeName(message.optString("suggestedName", "Document")));
                    break;
                case "import-image":
                    startImagePicker(rid);
                    break;
                case "load-attachments":
                    loadAttachments(rid, message.optJSONArray("ids"));
                    break;
                case "prune-attachments":
                    pruneAttachments(rid, message.optJSONArray("keep"));
                    break;
                case "reveal":
                    reply(rid, new JSONObject().put("revealed", true));
                    break;
                case "quit":
                    reply(rid, new JSONObject().put("ok", true));
                    finish();
                    break;
                default:
                    reply(rid, new JSONObject());
                    break;
            }
        } catch (Exception error) {
            replyError(rid, error.getMessage() == null ? "Android host error" : error.getMessage());
        }
    }

    private void reply(long rid, JSONObject payload) {
        if (rid < 0) return;
        try {
            payload.put("type", "reply");
            payload.put("rid", rid);
            if (!payload.has("ok")) payload.put("ok", true);
            String script = "window.chrome&&window.chrome.webview&&window.chrome.webview.__receive("
                    + payload + ");";
            webView.evaluateJavascript(script, null);
        } catch (Exception error) {
            Toast.makeText(this, "Bridge reply failed", Toast.LENGTH_SHORT).show();
        }
    }

    private void replyError(long rid, String message) {
        try {
            JSONObject payload = new JSONObject();
            payload.put("type", "reply");
            payload.put("rid", rid);
            payload.put("ok", false);
            payload.put("error", message);
            String script = "window.chrome&&window.chrome.webview&&window.chrome.webview.__receive("
                    + payload + ");";
            webView.evaluateJavascript(script, null);
        } catch (Exception ignored) {
        }
    }

    private static String safeName(String value) {
        String name = value == null ? "" : value.trim();
        if (name.isEmpty()) name = "Document";
        return name.replaceAll("[\\\\/:*?\"<>|]", "-");
    }

    private void startOpenDocument(long rid) {
        pendingRid = rid;
        pendingKind = "open";
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("text/*");
        startActivityForResult(intent, REQ_OPEN);
    }

    private void startSaveDocument(long rid, String kind, String content, String name, String mime) {
        pendingRid = rid;
        pendingKind = kind;
        pendingContent = content;
        pendingName = name;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(mime);
        intent.putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(intent, "html".equals(kind) ? REQ_SAVE_HTML : REQ_SAVE_SOURCE);
    }

    private void startImagePicker(long rid) {
        pendingRid = rid;
        pendingKind = "image";
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/*");
        startActivityForResult(intent, REQ_IMAGE);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        long rid = pendingRid;
        pendingRid = -1;

        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            try {
                reply(rid, new JSONObject().put("canceled", true));
            } catch (Exception ignored) {
            }
            return;
        }

        Uri uri = data.getData();
        try {
            switch (requestCode) {
                case REQ_OPEN: {
                    String content = readText(uri);
                    String name = displayName(uri);
                    reply(rid, new JSONObject()
                            .put("path", uri.toString())
                            .put("name", name)
                            .put("content", content));
                    break;
                }
                case REQ_SAVE_SOURCE:
                case REQ_SAVE_HTML: {
                    writeText(uri, pendingContent);
                    String name = displayName(uri);
                    if (name == null || name.isEmpty()) name = pendingName;
                    reply(rid, new JSONObject()
                            .put("path", uri.toString())
                            .put("name", name)
                            .put("saved", true));
                    break;
                }
                case REQ_IMAGE: {
                    byte[] bytes = readBytes(uri);
                    String name = displayName(uri);
                    String id = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
                    File dir = attachmentsDir();
                    if (!dir.exists()) dir.mkdirs();
                    try (OutputStream out = new FileOutputStream(new File(dir, id))) {
                        out.write(bytes);
                    }
                    String dataUrl = "data:" + mimeOf(bytes) + ";base64,"
                            + Base64.encodeToString(bytes, Base64.NO_WRAP);
                    reply(rid, new JSONObject()
                            .put("id", id)
                            .put("name", name)
                            .put("dataUrl", dataUrl));
                    break;
                }
                default:
                    reply(rid, new JSONObject().put("canceled", true));
                    break;
            }
        } catch (Exception error) {
            replyError(rid, error.getMessage() == null ? "File operation failed" : error.getMessage());
        }
    }

    private void loadAttachments(long rid, JSONArray ids) {
        JSONObject map = new JSONObject();
        if (ids != null) {
            for (int i = 0; i < ids.length(); i++) {
                String id = ids.optString(i, "");
                if (id.isEmpty()) continue;
                File file = new File(attachmentsDir(), id);
                if (!file.isFile()) continue;
                try {
                    byte[] bytes = readFileBytes(file);
                    map.put(id, "data:" + mimeOf(bytes) + ";base64,"
                            + Base64.encodeToString(bytes, Base64.NO_WRAP));
                } catch (Exception ignored) {
                }
            }
        }
        try {
            reply(rid, new JSONObject().put("attachments", map));
        } catch (Exception ignored) {
        }
    }

    private void pruneAttachments(long rid, JSONArray keep) {
        List<String> ids = new ArrayList<>();
        if (keep != null) {
            for (int i = 0; i < keep.length(); i++) ids.add(keep.optString(i, ""));
        }
        File dir = attachmentsDir();
        File[] files = dir.listFiles();
        if (files != null) {
            for (File file : files) {
                if (!ids.contains(file.getName())) file.delete();
            }
        }
        try {
            reply(rid, new JSONObject().put("pruned", true));
        } catch (Exception ignored) {
        }
    }

    private void printHtml(long rid, String html, String name) {
        if (printView != null) {
            printView.destroy();
            printView = null;
        }
        printView = new WebView(this);
        WebSettings settings = printView.getSettings();
        settings.setJavaScriptEnabled(false);
        printView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                try {
                    PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    PrintAttributes attributes = new PrintAttributes.Builder()
                            .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                            .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                            .build();
                    manager.print(name, view.createPrintDocumentAdapter(name), attributes);
                    reply(rid, new JSONObject().put("printed", true));
                } catch (Exception error) {
                    replyError(rid, "Could not open the Android print dialog");
                }
            }
        });
        printView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
    }

    private File attachmentsDir() {
        return new File(getFilesDir(), "attachments");
    }

    private String displayName(Uri uri) {
        try (android.database.Cursor cursor =
                     getContentResolver().query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int index = cursor.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME);
                if (index >= 0) return cursor.getString(index);
            }
        } catch (Exception ignored) {
        }
        String last = uri.getLastPathSegment();
        return last == null ? "" : last;
    }

    private String readText(Uri uri) throws Exception {
        try (InputStream input = getContentResolver().openInputStream(uri)) {
            if (input == null) throw new Exception("Could not open that file");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int read;
            while ((read = input.read(buffer)) != -1) out.write(buffer, 0, read);
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private byte[] readBytes(Uri uri) throws Exception {
        try (InputStream input = getContentResolver().openInputStream(uri)) {
            if (input == null) throw new Exception("Could not open that file");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int read;
            while ((read = input.read(buffer)) != -1) out.write(buffer, 0, read);
            return out.toByteArray();
        }
    }

    private byte[] readFileBytes(File file) throws Exception {
        try (InputStream input = new FileInputStream(file)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int read;
            while ((read = input.read(buffer)) != -1) out.write(buffer, 0, read);
            return out.toByteArray();
        }
    }

    private void writeText(Uri uri, String content) throws Exception {
        try (OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
            if (output == null) throw new Exception("Could not write that file");
            output.write(content.getBytes(StandardCharsets.UTF_8));
        }
    }

    private static String mimeOf(byte[] bytes) {
        if (bytes == null || bytes.length < 4) return "application/octet-stream";
        if ((bytes[0] & 0xFF) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G') {
            return "image/png";
        }
        if ((bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8) return "image/jpeg";
        if (bytes[0] == 'G' && bytes[1] == 'I' && bytes[2] == 'F') return "image/gif";
        if (bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F') {
            return "image/webp";
        }
        String head = new String(bytes, 0, Math.min(bytes.length, 256), StandardCharsets.UTF_8)
                .trim().toLowerCase();
        if (head.startsWith("<svg") || head.startsWith("<?xml")) return "image/svg+xml";
        return "application/octet-stream";
    }
}
