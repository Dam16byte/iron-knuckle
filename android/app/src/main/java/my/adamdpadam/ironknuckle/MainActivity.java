package my.adamdpadam.ironknuckle;

import android.app.Activity;
import android.graphics.Color;
import android.os.*;
import android.util.Log;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.Collections;

/** One full-screen page that plays the game from the device and quietly looks for a newer version. */
public class MainActivity extends Activity {
    private static final String HOST = "game.ironknuckle.local";
    private WebView web;
    private Files files;
    private long looked;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        try { files = new Files(new File(getFilesDir(), "game"), p -> getAssets().open(p), BuildConfig.SITE); }
        catch (Exception e) { throw new IllegalStateException("The game's files are missing from this build", e); }
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(7, 9, 13));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setUserAgentString(s.getUserAgentString() + " IronKnuckleApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!HOST.equals(r.getUrl().getHost())) return null;
                String p = r.getUrl().getPath(); p = p == null || p.equals("/") ? "index.html" : p.substring(1);
                try { return new WebResourceResponse(Files.type(p), p.matches(".*\\.(html|js|json|webmanifest)") ? "utf-8" : null, files.open(p)); }
                catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0])); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/");
        look();
    }

    private void look() {
        if (SystemClock.elapsedRealtime() - looked < 1800000 && looked > 0) return;
        looked = SystemClock.elapsedRealtime();
        new Thread(() -> {
            try { if (files.update()) runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript("window.__update&&window.__update()", null); }); }
            catch (Exception e) { Log.w("IronKnuckle", "No update this time: " + e); }
        }, "update").start();
    }

    @SuppressWarnings("deprecation")
    private void full() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) full(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); look(); }
    @Override public void onBackPressed() { moveTaskToBack(true); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
