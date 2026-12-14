package uk.basit.kidsday;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.io.FileInputStream;

/**
 * Full-screen wall display. The page's design (index.html) updates itself from GitHub:
 * on start and every hour it fetches the latest copy; if that fails it uses the last copy
 * it saved, then the one built into the app. Pictures, fonts and sounds always come from
 * the app itself, so a new picture still needs a reinstall; a design change does not.
 */
public class MainActivity extends Activity {
    private static final String REMOTE =
        "https://raw.githubusercontent.com/BKAY-ai/kids-day-firetv/main/app/src/main/assets/index.html";
    private static final String BASE = "file:///android_asset/";
    private static final long CHECK_EVERY_MS = 60L * 60L * 1000L;

    private WebView web;
    private long lastBack = 0;
    private String shown = null;
    private final Handler handler = new Handler(Looper.getMainLooper());

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false); // OK on the remote starts the adhkar straight away
        web.setBackgroundColor(0xFF000000);
        web.setWebViewClient(new WebViewClient());
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        web.addJavascriptInterface(new Bridge(), "Native");
        setContentView(web);

        String cached = readCache();
        show(cached);   // instant start: last saved design, or the built-in one
        web.requestFocus();
        hideBars();
        checkForUpdate();
    }

    /** Show a design; null means the copy built into the app. Skips if nothing changed. */
    private void show(String html) {
        if (html == null) {
            if ("builtin".equals(shown)) return;
            shown = "builtin";
            web.loadUrl(BASE + "index.html");
        } else {
            if (html.equals(shown)) return;
            shown = html;
            web.loadDataWithBaseURL(BASE, html, "text/html", "utf-8", null);
        }
    }

    private void checkForUpdate() {
        new Thread(() -> {
            String html = fetch(REMOTE + "?t=" + System.currentTimeMillis());
            if (html != null && html.contains("<html") && html.contains("</html>")) {
                writeCache(html);
                handler.post(() -> show(html));
            }
            handler.postDelayed(this::checkForUpdate, CHECK_EVERY_MS);
        }).start();
    }

    private static String fetch(String address) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(address).openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(8000);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                return new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }


    /** Lets the page read Hisn al-Muslim's text feed (Arabic + English for each dua). Only that one address is allowed. */
    private class Bridge {
        @JavascriptInterface
        public void fetchText(final String reqId, final String url) {
            if (url == null || !url.startsWith("https://www.hisnmuslim.com/api/")) return;
            new Thread(() -> {
                String body = fetch(url);
                final String js = "window.__nativeDone(" + JSONObject.quote(reqId) + "," + JSONObject.quote(body == null ? "" : body) + ")";
                handler.post(() -> web.evaluateJavascript(js, null));
            }).start();
        }
    }

    private File cacheFile() { return new File(getFilesDir(), "index.html"); }

    private String readCache() {
        try {
            File f = cacheFile();
            if (!f.exists()) return null;
            try (InputStream in = new FileInputStream(f)) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                return new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
        } catch (Exception e) { return null; }
    }

    private void writeCache(String html) {
        try (FileOutputStream o = new FileOutputStream(cacheFile())) {
            o.write(html.getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) { }
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    private boolean firstResume = true;
    @Override protected void onResume() {
        super.onResume();
        if (firstResume) { firstResume = false; return; }
        checkForUpdateOnce();
    }

    /** Coming back to the app (e.g. from the home screen) also checks for a new design. */
    private void checkForUpdateOnce() {
        new Thread(() -> {
            String html = fetch(REMOTE + "?t=" + System.currentTimeMillis());
            if (html != null && html.contains("<html") && html.contains("</html>")) {
                writeCache(html);
                handler.post(() -> show(html));
            }
        }).start();
    }

    /** Back: the page handles it first (closes the player, returns to Today); otherwise press twice quickly to leave. */
    @Override public boolean onKeyDown(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK) {
            web.evaluateJavascript("window.tvBack && window.tvBack()", r -> {
                if (!"true".equals(r)) {
                    long now = System.currentTimeMillis();
                    if (now - lastBack < 1500) finish();
                    lastBack = now;
                }
            });
            return true;
        }
        return super.onKeyDown(code, e);
    }
}
