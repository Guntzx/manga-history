import initSqlJs from "sql.js";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export interface MangaEntry {
  name: string;
  visits: number;
  lastChapter: string | null;
  lastVisit: string; // ISO string
}

export interface ExtractResult {
  browser: string;
  total: number;
  mangas: MangaEntry[];
}

type BrowserType = "chromium" | "firefox";

interface Candidate {
  browser: string;
  file: string;
  type: BrowserType;
}

// ── Navegadores Chromium (comparten el mismo esquema SQLite) ──────────────
const CHROMIUM_CANDIDATES: Candidate[] = [
  // ── Windows ──────────────────────────────────────────────────────────
  { browser: "Brave",         type: "chromium", file: path.join(os.homedir(), "AppData/Local/BraveSoftware/Brave-Browser/User Data/Default/History") },
  { browser: "Chrome",        type: "chromium", file: path.join(os.homedir(), "AppData/Local/Google/Chrome/User Data/Default/History") },
  { browser: "Chrome Beta",   type: "chromium", file: path.join(os.homedir(), "AppData/Local/Google/Chrome Beta/User Data/Default/History") },
  { browser: "Chrome Dev",    type: "chromium", file: path.join(os.homedir(), "AppData/Local/Google/Chrome Dev/User Data/Default/History") },
  { browser: "Chrome Canary", type: "chromium", file: path.join(os.homedir(), "AppData/Local/Google/Chrome SxS/User Data/Default/History") },
  { browser: "Edge",          type: "chromium", file: path.join(os.homedir(), "AppData/Local/Microsoft/Edge/User Data/Default/History") },
  { browser: "Edge Beta",     type: "chromium", file: path.join(os.homedir(), "AppData/Local/Microsoft/Edge Beta/User Data/Default/History") },
  { browser: "Edge Dev",      type: "chromium", file: path.join(os.homedir(), "AppData/Local/Microsoft/Edge Dev/User Data/Default/History") },
  { browser: "Opera",         type: "chromium", file: path.join(os.homedir(), "AppData/Roaming/Opera Software/Opera Stable/History") },
  { browser: "Opera GX",      type: "chromium", file: path.join(os.homedir(), "AppData/Roaming/Opera Software/Opera GX Stable/History") },
  { browser: "Opera Beta",    type: "chromium", file: path.join(os.homedir(), "AppData/Roaming/Opera Software/Opera Beta/History") },
  { browser: "Opera Dev",     type: "chromium", file: path.join(os.homedir(), "AppData/Roaming/Opera Software/Opera Developer/History") },
  { browser: "Vivaldi",       type: "chromium", file: path.join(os.homedir(), "AppData/Local/Vivaldi/User Data/Default/History") },
  { browser: "Chromium",      type: "chromium", file: path.join(os.homedir(), "AppData/Local/Chromium/User Data/Default/History") },
  { browser: "Yandex",        type: "chromium", file: path.join(os.homedir(), "AppData/Local/Yandex/YandexBrowser/User Data/Default/History") },
  { browser: "Whale",         type: "chromium", file: path.join(os.homedir(), "AppData/Local/Naver/Naver Whale/User Data/Default/History") },
  { browser: "Arc",           type: "chromium", file: path.join(os.homedir(), "AppData/Local/Arc/User Data/Default/History") },
  { browser: "Thorium",       type: "chromium", file: path.join(os.homedir(), "AppData/Local/Thorium/User Data/Default/History") },
  { browser: "Cent Browser",  type: "chromium", file: path.join(os.homedir(), "AppData/Local/CentBrowser/User Data/Default/History") },
  { browser: "Cốc Cốc",       type: "chromium", file: path.join(os.homedir(), "AppData/Local/CocCoc/Browser/User Data/Default/History") },

  // ── macOS ─────────────────────────────────────────────────────────────
  { browser: "Chrome",        type: "chromium", file: path.join(os.homedir(), "Library/Application Support/Google/Chrome/Default/History") },
  { browser: "Chrome Canary", type: "chromium", file: path.join(os.homedir(), "Library/Application Support/Google/Chrome Canary/Default/History") },
  { browser: "Brave",         type: "chromium", file: path.join(os.homedir(), "Library/Application Support/BraveSoftware/Brave-Browser/Default/History") },
  { browser: "Edge",          type: "chromium", file: path.join(os.homedir(), "Library/Application Support/Microsoft Edge/Default/History") },
  { browser: "Opera",         type: "chromium", file: path.join(os.homedir(), "Library/Application Support/com.operasoftware.Opera/History") },
  { browser: "Opera GX",      type: "chromium", file: path.join(os.homedir(), "Library/Application Support/com.operasoftware.OperaGX/History") },
  { browser: "Vivaldi",       type: "chromium", file: path.join(os.homedir(), "Library/Application Support/Vivaldi/Default/History") },
  { browser: "Arc",           type: "chromium", file: path.join(os.homedir(), "Library/Application Support/Arc/User Data/Default/History") },
  { browser: "Yandex",        type: "chromium", file: path.join(os.homedir(), "Library/Application Support/Yandex/YandexBrowser/Default/History") },
  { browser: "Whale",         type: "chromium", file: path.join(os.homedir(), "Library/Application Support/Naver/Whale/Default/History") },

  // ── Linux ─────────────────────────────────────────────────────────────
  { browser: "Chrome",        type: "chromium", file: path.join(os.homedir(), ".config/google-chrome/Default/History") },
  { browser: "Chrome Beta",   type: "chromium", file: path.join(os.homedir(), ".config/google-chrome-beta/Default/History") },
  { browser: "Chromium",      type: "chromium", file: path.join(os.homedir(), ".config/chromium/Default/History") },
  { browser: "Brave",         type: "chromium", file: path.join(os.homedir(), ".config/BraveSoftware/Brave-Browser/Default/History") },
  { browser: "Edge",          type: "chromium", file: path.join(os.homedir(), ".config/microsoft-edge/Default/History") },
  { browser: "Opera",         type: "chromium", file: path.join(os.homedir(), ".config/opera/History") },
  { browser: "Opera GX",      type: "chromium", file: path.join(os.homedir(), ".config/opera-gx/History") },
  { browser: "Vivaldi",       type: "chromium", file: path.join(os.homedir(), ".config/vivaldi/Default/History") },
  { browser: "Yandex",        type: "chromium", file: path.join(os.homedir(), ".config/yandex-browser/Default/History") },
];

// ── Firefox: busca perfiles dinámicamente (la carpeta tiene hash aleatorio) ──
function getFirefoxCandidates(): Candidate[] {
  const profileRoots = [
    path.join(os.homedir(), "AppData/Roaming/Mozilla/Firefox/Profiles"),   // Windows
    path.join(os.homedir(), "Library/Application Support/Firefox/Profiles"), // macOS
    path.join(os.homedir(), ".mozilla/firefox"),                             // Linux
  ];
  const candidates: Candidate[] = [];
  for (const root of profileRoots) {
    if (!fs.existsSync(root)) continue;
    try {
      for (const entry of fs.readdirSync(root)) {
        const places = path.join(root, entry, "places.sqlite");
        if (fs.existsSync(places)) {
          candidates.push({ browser: "Firefox", type: "firefox", file: places });
        }
      }
    } catch { /* sin permisos, ignorar */ }
  }
  return candidates;
}

// ── Filtros ───────────────────────────────────────────────────────────────
const SKIP_HOSTS = [
  "web.archive.org", "archive.org",
  "google.com", "google.cl", "google.es", "google.com.mx",
  "bing.com", "yahoo.com", "duckduckgo.com", "yandex.com",
];

const SKIP_NAMES = new Set([
  "page", "inicio", "home", "portada", "biblioteca", "library",
  "en mantenimiento", "maintenance", "not found", "404",
  "login", "register", "registro",
  "tumangaonline", "lectortmo", "lectorxd", "zonatmo", "zonatmo.com",
  "mangadex", "manganato", "mangaplus", "inmanga", "mangasnosekai",
  "asurascans", "reaperscans", "flamescans", "tcbscans", "unionmangas",
  "wayback machine", "internet archive", "wayback",
  "cloudflare", "just a moment", "ddos protection",
  "google translate", "recaptcha",
]);

// ── Extracción de nombre y capítulo ───────────────────────────────────────
function slug(s: string) {
  try { return decodeURIComponent(s).replace(/-/g, " ").trim(); }
  catch { return s.replace(/-/g, " ").trim(); }
}

function fmt(raw: string) {
  const n = parseFloat(raw);
  return isNaN(n) ? raw : String(n);
}

const MANGA_HOSTS = [
  "lectorxd", "lectortmo", "zonatmo", "tumangaonline", "tmo",
  "mangadex", "manganato", "mangaplus", "inmanga", "mangasnosekai",
  "asurascans", "reaperscans", "flamescans", "tcbscans", "unionmangas",
];

function extract(url: string, title: string): { name: string; chapter?: string } | null {
  try {
    const { hostname, pathname } = new URL(url);
    if (SKIP_HOSTS.some(h => hostname.includes(h))) return null;

    if (hostname.includes("lectorxd")) {
      const m = pathname.match(/\/(?:manga|manhwa|manhua)\/([^/?#]+)/i);
      if (!m) return null;
      return { name: title ? title.replace(/\s*\([^)]*\)\s*-\s*Lector\s*XD.*/i, "").trim() : slug(m[1]) };
    }
    if (hostname.includes("lectortmo")) {
      const cm = pathname.match(/\/manga-chapter\/(.+?)-cap-([\d.]+)\/?$/i);
      if (cm) {
        const tm = title?.match(/^(.+?)\s*[—–]\s*Cap\.\s*([\d.]+)/i);
        if (tm) return { name: tm[1].trim(), chapter: fmt(tm[2]) };
        return { name: slug(cm[1]), chapter: fmt(cm[2]) };
      }
      const m = pathname.match(/\/manga\/([^/?#]+)/i);
      if (m && m[1] !== "page") return { name: slug(m[1]) };
      return null;
    }
    if (hostname.includes("zonatmo")) {
      const lm = pathname.match(/\/library\/manga\/\d+\/([^/?#]+)/i);
      if (lm) return { name: title ? title.replace(/\s*-\s*(Manga|Manhwa|Manhua)\s*-\s*ZonaTMO.*/i, "").trim() : slug(lm[1]) };
      if (pathname.match(/\/(?:view_uploads|viewer)\//i)) {
        const tm = title?.match(/^(.+?)\s*-\s*-\s*Capítulo\s+([\d.]+)/i);
        if (tm) return { name: tm[1].trim(), chapter: fmt(tm[2]) };
      }
      return null;
    }
    if (hostname.includes("tmo") || hostname.includes("tumangaonline")) {
      const m = pathname.match(/\/(?:library\/manga|manga)\/([^/?#]+)/i);
      if (m) return { name: slug(m[1]) };
      if (title) return { name: title.replace(/\s*[-–|].*$/, "").trim() };
      return null;
    }
    if (hostname.includes("mangasnosekai")) {
      const m = pathname.match(/\/(?:manga|manhwa|serie)\/([^/?#]+)/i);
      if (m) return { name: slug(m[1]) };
      return null;
    }
    if (hostname.includes("mangadex")) {
      const m = pathname.match(/\/title\/[^/]+\/([^/?#]+)/);
      if (m) return { name: slug(m[1]) };
    }
    if (hostname.includes("manganato")) {
      const m = pathname.match(/\/manga-([^/?#]+)/);
      if (m) return { name: slug(m[1]) };
    }
    if (["asurascans","reaperscans","flamescans","tcbscans"].some(s => hostname.includes(s))) {
      const m = pathname.match(/\/(?:manga|series|comic)\/([^/?#]+)/i);
      if (m) return { name: slug(m[1]) };
    }
    if (title && MANGA_HOSTS.some(h => hostname.includes(h))) {
      return { name: title.replace(/\s*[-–|·(].*$/, "").trim() };
    }
    return null;
  } catch {
    return null;
  }
}

// ── Conversión de tiempo ──────────────────────────────────────────────────
function chromeTimeToDate(t: number): Date {
  // Microsegundos desde 1601-01-01 → ms desde 1970-01-01
  return new Date(t / 1000 - 11644473600000);
}

function firefoxTimeToDate(t: number): Date {
  // Microsegundos desde 1970-01-01 → ms desde 1970-01-01
  return new Date(t / 1000);
}

// ── Extracción principal ──────────────────────────────────────────────────
export async function extractMangas(patterns: RegExp[]): Promise<ExtractResult> {
  const all: Candidate[] = [...CHROMIUM_CANDIDATES, ...getFirefoxCandidates()];
  const found = all.find(c => fs.existsSync(c.file));

  if (!found) {
    throw new Error(
      "No se encontró ningún historial de navegador compatible. " +
      "Navegadores soportados: Chrome, Brave, Edge, Opera, Opera GX, " +
      "Vivaldi, Firefox, Yandex, Arc, Whale y más."
    );
  }

  const tempPath = path.join(os.tmpdir(), `manga_history_${Date.now()}.db`);
  fs.copyFileSync(found.file, tempPath);

  const SQL = await initSqlJs();
  const buf = fs.readFileSync(tempPath);
  fs.unlinkSync(tempPath);

  const db = new SQL.Database(buf);

  let rows: any[][];
  if (found.type === "firefox") {
    const result = db.exec(`
      SELECT url, title, visit_count, last_visit_date
      FROM moz_places
      WHERE visit_count > 0
        AND url NOT LIKE 'place:%'
        AND url NOT LIKE 'about:%'
        AND last_visit_date IS NOT NULL
      ORDER BY last_visit_date DESC
    `);
    rows = result[0]?.values ?? [];
  } else {
    const result = db.exec(`
      SELECT url, title, visit_count, last_visit_time
      FROM urls
      WHERE visit_count > 0
      ORDER BY last_visit_time DESC
    `);
    rows = result[0]?.values ?? [];
  }
  db.close();

  const toDate = found.type === "firefox" ? firefoxTimeToDate : chromeTimeToDate;
  const map = new Map<string, { displayName: string; visits: number; lastChapter?: string; lastVisit: Date }>();

  for (const [url, title, visits, time] of rows) {
    if (!patterns.some(p => p.test(url as string))) continue;
    const ext = extract(url as string, title as string);
    if (!ext || ext.name.length < 3) continue;
    const key = ext.name.toLowerCase().trim();
    if (SKIP_NAMES.has(key)) continue;
    const date = toDate(time as number);

    if (!map.has(key)) {
      map.set(key, { displayName: ext.name, visits: visits as number, lastChapter: ext.chapter, lastVisit: date });
    } else {
      const e = map.get(key)!;
      e.visits += visits as number;
      if (date > e.lastVisit) e.lastVisit = date;
      if (ext.chapter && (!e.lastChapter || parseFloat(ext.chapter) > parseFloat(e.lastChapter))) {
        e.lastChapter = ext.chapter;
      }
    }
  }

  const mangas = [...map.values()]
    .sort((a, b) => b.lastVisit.getTime() - a.lastVisit.getTime())
    .map(m => ({
      name: m.displayName,
      visits: m.visits,
      lastChapter: m.lastChapter ?? null,
      lastVisit: m.lastVisit.toISOString(),
    }));

  return { browser: found.browser, total: mangas.length, mangas };
}
