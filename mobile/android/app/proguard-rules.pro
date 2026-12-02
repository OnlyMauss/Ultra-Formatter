# Keep the JavaScript bridge entry point.
-keepclassmembers class com.ultraformatter.app.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
