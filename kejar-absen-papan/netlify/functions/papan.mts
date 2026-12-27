/* Papan skor Kejar Absen. Tanpa login: tiap HP punya kode acak sendiri, yang disimpan di sini cuma sidiknya.
   Isi papan ditulis di nama kunci (skor, sidik, tokoh, rute, jam, nama), jadi satu daftar kunci sudah cukup
   buat menyusun peringkat dan tidak ada data bersama yang ditimpa dua orang sekaligus. */
import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const RUMAH = ["bekasi", "depok", "bogor", "tangerang"];
const KANTOR = ["scbd", "kuningan", "simatupang", "thamrin", "pluit", "pik", "gading"];
const PAPAN = ["h", "m", "a"] as const;
type P = (typeof PAPAN)[number];
type Baris = { i: string; s: number; w: number; o: string; d: string; j: number; n: string };
type Catatan = { n: string; w: number; k: Partial<Record<P, string>> };

const toko = () => getStore({ name: "kejar-papan", consistency: "strong" });
const kepala = { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" };
const jawab = (x: unknown, status = 200, h: Record<string, string> = {}) =>
  new Response(JSON.stringify(x), { status, headers: { ...kepala, "cache-control": "no-store", ...h } });

/* ---------- waktu Jakarta ---------- */
function awalan(p: P, t = Date.now()): string {
  const d = new Date(t + 7 * 3600e3), hari = d.toISOString().slice(0, 10).replace(/-/g, "");
  if (p === "a") return "a/";
  if (p === "h") return "h" + hari + "/";
  const s = new Date(d);
  s.setUTCDate(s.getUTCDate() - ((s.getUTCDay() + 6) % 7));
  return "m" + s.toISOString().slice(0, 10).replace(/-/g, "") + "/";
}

/* ---------- nama ---------- */
const KASAR = "anjing anjeng bangsat kontol memek ngentot entot jembut pepek goblok jancok jancuk cukimai cukimay bajingan lonte pelacur bokep colmek peler ngewe perkosa fuck nigg bitch cunt pussy porn hitler nazi rapist pukimak kimak itil toket kadrun cebong".split(" ");
const KASAR1 = "asu babi coli tai taik sex seks dick ewe pler perek anj ajg bgst kntl mmk ngntt jmbt".split(" ");
const ANGKA: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "9": "g" };
export function bersihNama(x: unknown): string | null {
  if (typeof x !== "string") return null;
  const n = x.normalize("NFKC").replace(/[^\p{L}\p{N} ._'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 14).trim();
  if ([...n].length < 2 || !/\p{L}/u.test(n)) return null;
  if (n.replace(/\D/g, "").length > 5 || /(www|http|\.com|\.id|\.net)/i.test(n)) return null;
  const l = n.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[01345789]/g, (c) => ANGKA[c] ?? c);
  const rapat = l.replace(/[^a-z]/g, "").replace(/(.)\1+/g, "$1"), kata = l.split(/[^a-z]+/).map((k) => k.replace(/(.)\1+/g, "$1"));
  if (KASAR.some((k) => rapat.includes(k.replace(/(.)\1+/g, "$1")))) return null;
  if (KASAR1.some((k) => kata.includes(k) || rapat === k)) return null;
  return n;
}

/* ---------- karcis: skor cuma diterima kalau perjalanannya memang dimulai dan cukup lama ---------- */
let rahasia = "";
async function kunci(): Promise<string> {
  if (rahasia) return rahasia;
  const s = getStore({ name: "kejar-atur", consistency: "strong" });
  let k = await s.get("kunci");
  if (!k) {
    await s.set("kunci", randomBytes(32).toString("hex"), { onlyIfNew: true });
    k = await s.get("kunci");
  }
  return (rahasia = k || "");
}
const cap = (x: string, k: string) => createHmac("sha256", k).update(x).digest("hex").slice(0, 32);
const sidik = (p: string) => createHash("sha256").update("kejar:" + p).digest("hex").slice(0, 12);

/* ---------- papan ---------- */
const tulis = (b: Baris) =>
  [String(999999 - b.s).padStart(6, "0"), b.i, b.w, b.o, b.d, b.j, encodeURIComponent(b.n)].join("~");
function baca(k: string): Baris | null {
  const [s, i, w, o, d, j, ...n] = k.slice(k.indexOf("/") + 1).split("~");
  if (!i || !n.length) return null;
  try { return { s: 999999 - +s, i, w: +w, o, d, j: +j, n: decodeURIComponent(n.join("~")) }; } catch { return null; }
}
const ingat = new Map<string, { t: number; r: Baris[] }>();
async function daftar(p: P, segar = false): Promise<Baris[]> {
  const a = awalan(p), c = ingat.get(a);
  if (c && !segar && Date.now() - c.t < 8000) return c.r;
  const { blobs } = await toko().list({ prefix: a });
  const lihat = new Set<string>(), r: Baris[] = [];
  for (const b of blobs.map((q) => baca(q.key)).filter((q): q is Baris => !!q).sort((x, y) => y.s - x.s))
    if (!lihat.has(b.i)) { lihat.add(b.i); r.push(b); }
  ingat.set(a, { t: Date.now(), r });
  return r;
}

export default async (req: Request) => {
  const u = new URL(req.url), jalan = u.pathname.replace(/^\/api\//, "");
  if (req.method === "OPTIONS")
    return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET,POST", "access-control-max-age": "86400" } });
  try {
    if (req.method === "GET" && jalan === "papan") {
      const p = (PAPAN as readonly string[]).includes(u.searchParams.get("p") || "") ? (u.searchParams.get("p") as P) : "h", r = await daftar(p);
      return jawab({ n: r.length, r: r.slice(0, 100).map((b) => [b.n, b.w, b.o, b.d, b.j, b.s, b.i]) }, 200, {
        "cache-control": "public, max-age=8",
        "netlify-cdn-cache-control": "public, max-age=15, stale-while-revalidate=60",
        "netlify-vary": "query=p",
      });
    }
    if (req.method !== "POST") return jawab({ e: "jalan" }, 404);
    if (jalan === "mulai") {
      const x = Date.now().toString(36) + "." + randomBytes(9).toString("hex");
      return jawab({ k: x + "." + cap(x, await kunci()) });
    }
    const teks = await req.text();
    if (teks.length > 1000) return jawab({ e: "isi" }, 413);
    const b = JSON.parse(teks) as Record<string, unknown>;
    if (typeof b.p !== "string" || !/^[a-z0-9-]{20,60}$/i.test(b.p)) return jawab({ e: "isi" }, 400);
    const n = bersihNama(b.n), w = Number(b.w) | 0, s = toko(), id = sidik(b.p);
    if (!n) return jawab({ e: "nama" }, 422);
    if (w < 0 || w > 4) return jawab({ e: "isi" }, 400);
    const lama = ((await s.get("p/" + id, { type: "json" })) as Catatan | null) ?? { n, w, k: {} };

    if (jalan === "nama") {
      for (const p of PAPAN) {
        const k = lama.k[p], q = k && k.startsWith(awalan(p)) ? baca(k) : null;
        if (!k || !q) continue;
        const kb = awalan(p) + tulis({ ...q, n, w });
        if (kb !== k) { await s.set(kb, ""); await s.delete(k); lama.k[p] = kb; ingat.delete(awalan(p)); }
      }
      await s.setJSON("p/" + id, { n, w, k: lama.k });
      return jawab({ i: id, n });
    }

    if (jalan !== "skor") return jawab({ e: "jalan" }, 404);
    const sk = Math.round(Number(b.s)), j = Math.round(Number(b.j)), o = String(b.o), d = String(b.d), [t0, nn, c] = String(b.k).split(".");
    if (!RUMAH.includes(o) || !KANTOR.includes(d) || !(sk >= 0 && sk <= 90000) || !(j >= 500 && j <= 640)) return jawab({ e: "isi" }, 400);
    const cc = cap(t0 + "." + nn, await kunci());
    if (!c || c.length !== cc.length || !timingSafeEqual(Buffer.from(c), Buffer.from(cc))) return jawab({ e: "karcis" }, 403);
    const lamanya = (Date.now() - parseInt(t0, 36)) / 1000;
    if (lamanya < 60 || lamanya > 7200 || sk > lamanya * 600) return jawab({ e: "karcis" }, 403);
    const { modified } = await s.set("t/" + nn, id, { onlyIfNew: true });
    if (!modified) return jawab({ e: "karcis" }, 409);

    const hasil: Record<string, unknown> = { i: id, n }, tulisan: Promise<void>[] = [];
    for (const p of PAPAN) {
      const a = awalan(p), k = lama.k[p], q = k && k.startsWith(a) ? baca(k) : null;
      if (q && q.s >= sk) continue;
      const kb = a + tulis({ i: id, s: sk, w, o, d, j, n });
      lama.k[p] = kb;
      if (kb !== k) tulisan.push(s.set(kb, "").then(async () => { if (q && k) await s.delete(k); }));
    }
    await Promise.all(tulisan);
    await s.setJSON("p/" + id, { n, w, k: lama.k });
    await Promise.all(PAPAN.map(async (p) => {
      const r = await daftar(p, true), x = r.findIndex((q) => q.i === id);
      hasil[p] = x < 0 ? null : [x + 1, r.length, r[x].s];
    }));
    return jawab(hasil);
  } catch (e) {
    if (e instanceof SyntaxError) return jawab({ e: "isi" }, 400);
    console.error(e);
    return jawab({ e: "server" }, 500);
  }
};

export const config: Config = {
  path: ["/api/papan", "/api/mulai", "/api/skor", "/api/nama"],
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 150 },
};
