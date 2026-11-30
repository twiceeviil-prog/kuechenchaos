package at.umut.kuechenchaos;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Startet das Spiel im Vollbild. Das Spiel liegt eingebaut in den App-Assets und
 * wird beim ersten Start in den internen Speicher kopiert. Ist unter UPDATE_URL
 * eine neuere Version hinterlegt, lädt die App sie im Hintergrund nach und nutzt
 * sie beim nächsten Start. Schlägt irgendetwas fehl, startet die eingebaute Version.
 */
public class MainActivity extends Activity {

    /** Hochzählen bei jeder neuen eingebauten Spielversion (= versionCode). */
    private static final int BUNDLED_VERSION=7;

    /**
     * Basis-Adresse der Online-Version für automatische Updates, MIT Schrägstrich am Ende.
     * Trage hier deine GitHub-Pages-Adresse ein, z. B.:
     *   "https://DEINNAME.github.io/kuechenchaos/"
     * Dort müssen "version.txt" (eine Zahl) und "game.zip" liegen – der Pages-Workflow
     * legt beides automatisch an. Leer lassen = kein automatisches Update (Spiel läuft trotzdem).
     */
    private static final String UPDATE_URL = "https://twiceeviil-prog.github.io/kuechenchaos/";

    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);

        web.setWebViewClient(new WebViewClient());
        setContentView(web);
        hideSystemBars();

        web.loadUrl(resolveStartUrl());
        startUpdateCheck();
    }

    /** Spielt aus dem internen Speicher (aktualisierbar); faellt sonst auf die eingebauten Assets zurueck. */
    private String resolveStartUrl() {
        try {
            SharedPreferences p = getSharedPreferences("kc", MODE_PRIVATE);
            File dir = new File(getFilesDir(), "game");
            File index = new File(dir, "index.html");
            int seeded = p.getInt("ver", 0);
            if (seeded < BUNDLED_VERSION || !index.exists()) {
                copyAssetDir("www", dir);
                if (new File(dir, "index.html").exists()) {
                    p.edit().putInt("ver", BUNDLED_VERSION).apply();
                }
            }
            if (index.exists()) return Uri_fromFile(index);
        } catch (Throwable ignored) {
        }
        return "file:///android_asset/www/index.html";
    }

    private static String Uri_fromFile(File f) {
        return "file://" + f.getAbsolutePath();
    }

    /** Kopiert einen Asset-Ordner rekursiv in den internen Speicher. */
    private void copyAssetDir(String assetPath, File outDir) throws Exception {
        String[] names = getAssets().list(assetPath);
        if (names == null || names.length == 0) {
            // Datei
            if (!outDir.getParentFile().exists()) outDir.getParentFile().mkdirs();
            InputStream in = getAssets().open(assetPath);
            writeStream(in, outDir);
            return;
        }
        if (!outDir.exists()) outDir.mkdirs();
        for (String n : names) {
            copyAssetDir(assetPath.isEmpty() ? n : assetPath + "/" + n, new File(outDir, n));
        }
    }

    private static void writeStream(InputStream in, File out) throws Exception {
        OutputStream os = new FileOutputStream(out);
        byte[] buf = new byte[8192];
        int r;
        while ((r = in.read(buf)) != -1) os.write(buf, 0, r);
        os.close();
        in.close();
    }

    /** Prueft online auf eine neuere Version und laedt sie fuer den naechsten Start herunter. */
    private void startUpdateCheck() {
        if (UPDATE_URL == null || UPDATE_URL.length() == 0) return;
        new Thread(new Runnable() {
            public void run() {
                try {
                    SharedPreferences p = getSharedPreferences("kc", MODE_PRIVATE);
                    int have = p.getInt("ver", BUNDLED_VERSION);
                    int remote = Integer.parseInt(fetch(UPDATE_URL + "version.txt").trim());
                    if (remote <= have) return;

                    File tmp = new File(getFilesDir(), "game_new");
                    deleteTree(tmp);
                    tmp.mkdirs();
                    if (!downloadZip(UPDATE_URL + "game.zip", tmp)) { deleteTree(tmp); return; }
                    if (!new File(tmp, "index.html").exists()) { deleteTree(tmp); return; }

                    File dir = new File(getFilesDir(), "game");
                    deleteTree(dir);
                    if (tmp.renameTo(dir)) {
                        p.edit().putInt("ver", remote).apply();
                        runOnUiThread(new Runnable() {
                            public void run() {
                                Toast.makeText(MainActivity.this,
                                        "Update geladen – beim nächsten Start aktiv.",
                                        Toast.LENGTH_LONG).show();
                            }
                        });
                    }
                } catch (Throwable ignored) {
                }
            }
        }).start();
    }

    private String fetch(String urlStr) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(urlStr).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(8000);
        InputStream in = c.getInputStream();
        StringBuilder sb = new StringBuilder();
        byte[] buf = new byte[256];
        int r;
        while ((r = in.read(buf)) != -1) sb.append(new String(buf, 0, r, "UTF-8"));
        in.close();
        c.disconnect();
        return sb.toString();
    }

    private boolean downloadZip(String urlStr, File outDir) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(urlStr).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(20000);
        ZipInputStream zin = new ZipInputStream(c.getInputStream());
        ZipEntry e;
        String base = outDir.getCanonicalPath() + File.separator;
        while ((e = zin.getNextEntry()) != null) {
            File f = new File(outDir, e.getName());
            // Schutz gegen Zip-Slip
            if (!f.getCanonicalPath().startsWith(base)) { zin.closeEntry(); continue; }
            if (e.isDirectory()) {
                f.mkdirs();
            } else {
                if (f.getParentFile() != null) f.getParentFile().mkdirs();
                OutputStream os = new FileOutputStream(f);
                byte[] buf = new byte[8192];
                int r;
                while ((r = zin.read(buf)) != -1) os.write(buf, 0, r);
                os.close();
            }
            zin.closeEntry();
        }
        zin.close();
        c.disconnect();
        return true;
    }

    private static void deleteTree(File f) {
        if (f == null || !f.exists()) return;
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteTree(k);
        f.delete();
    }

    private void hideSystemBars() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.appPause&&appPause()", null);
            web.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        hideSystemBars();
    }

    @Override
    public void onBackPressed() {
        if (web != null) web.evaluateJavascript("window.appBack&&appBack()", null);
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
