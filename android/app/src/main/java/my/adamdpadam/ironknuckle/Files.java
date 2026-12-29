package my.adamdpadam.ironknuckle;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import org.json.*;

/** The game's files: the set shipped inside the app, plus whatever newer files have been fetched since. A file is known by its SHA-256. */
final class Files {
    interface Shipped { InputStream open(String path) throws IOException; }

    private final File dir;
    private final Shipped shipped;
    private final String site;
    private Map<String, String> inside = new HashMap<>();
    private volatile Map<String, String> now = new HashMap<>();
    private volatile long number;

    Files(File dir, Shipped shipped, String site) throws IOException, JSONException {
        this.dir = dir; this.shipped = shipped; this.site = site;
        dir.mkdirs();
        JSONObject own = new JSONObject(text(shipped.open("version.json")));
        inside = list(own); now = inside; number = own.getLong("n");
        File f = new File(dir, "version.json");
        if (f.exists()) try {
            JSONObject got = new JSONObject(text(new FileInputStream(f)));
            Map<String, String> l = list(got);
            if (got.getLong("n") > number && complete(l)) { now = l; number = got.getLong("n"); }
        } catch (IOException | JSONException e) { f.delete(); }
    }

    InputStream open(String path) throws IOException {
        String sum = now.get(path);
        if (sum == null) return shipped.open(path);
        return sum.equals(inside.get(path)) ? shipped.open(path) : new FileInputStream(new File(dir, sum));
    }

    /** Fetches what changed. True when a newer version is complete on the device and will be used from the next load on. */
    boolean update() throws IOException, JSONException {
        if (site.isEmpty()) return false;
        String raw = text(get("version.json?t=" + System.currentTimeMillis()));
        JSONObject v = new JSONObject(raw);
        if (v.getLong("n") <= number) return false;
        Map<String, String> l = list(v);
        for (Map.Entry<String, String> e : l.entrySet()) if (!have(e.getKey(), e.getValue())) fetch(e.getKey(), e.getValue());
        File tmp = new File(dir, "version.tmp");
        try (OutputStream o = new FileOutputStream(tmp)) { o.write(raw.getBytes(StandardCharsets.UTF_8)); }
        if (!tmp.renameTo(new File(dir, "version.json"))) throw new IOException("version.json");
        Set<String> keep = new HashSet<>(l.values()), old = new HashSet<>(now.values());
        now = l; number = v.getLong("n");
        File[] all = dir.listFiles();
        if (all != null) for (File f : all) if (f.getName().length() == 64 && !keep.contains(f.getName()) && !old.contains(f.getName())) f.delete();
        return true;
    }

    private boolean have(String path, String sum) { return sum.equals(inside.get(path)) || new File(dir, sum).exists(); }

    private boolean complete(Map<String, String> l) {
        for (Map.Entry<String, String> e : l.entrySet()) if (!have(e.getKey(), e.getValue())) return false;
        return true;
    }

    private void fetch(String path, String sum) throws IOException {
        File tmp = new File(dir, "part");
        try {
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            try (InputStream i = get(path + "?v=" + sum.substring(0, 12)); OutputStream o = new FileOutputStream(tmp)) {
                byte[] b = new byte[65536];
                for (int n; (n = i.read(b)) > 0; ) { d.update(b, 0, n); o.write(b, 0, n); }
            }
            StringBuilder s = new StringBuilder();
            for (byte x : d.digest()) s.append(String.format(Locale.ROOT, "%02x", x));
            if (!s.toString().equals(sum)) throw new IOException("damaged: " + path);
            if (!tmp.renameTo(new File(dir, sum))) throw new IOException(path);
        } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); } finally { tmp.delete(); }
    }

    private InputStream get(String path) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(site + path).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new IOException(path + " " + c.getResponseCode());
        return c.getInputStream();
    }

    private static Map<String, String> list(JSONObject v) throws JSONException {
        JSONObject f = v.getJSONObject("files");
        Map<String, String> m = new HashMap<>();
        for (Iterator<String> k = f.keys(); k.hasNext(); ) {
            String p = k.next(), s = f.getString(p);
            if (!s.matches("[0-9a-f]{64}") || p.contains("..") || p.startsWith("/")) throw new JSONException("bad entry " + p);
            m.put(p, s);
        }
        return m;
    }

    static String text(InputStream in) throws IOException {
        try (InputStream i = in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
            return new String(o.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    static String type(String p) {
        String e = p.substring(p.lastIndexOf('.') + 1);
        switch (e) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "mp3": return "audio/mpeg";
            case "glb": return "model/gltf-binary";
            case "woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }
}
