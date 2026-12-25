/**
 * Smoke test otomatis untuk RoadLens (Node murni, tanpa dependensi).
 *
 * Cara pakai:
 *   npm run start          # di terminal lain (default http://localhost:3000)
 *   npm run smoke          # atau: $env:BASE_URL="https://..."; npm run smoke
 *
 * Memeriksa:
 *  - Semua 18 rute halaman ID/EN (status 200, ada <title>, canonical, og:image, <main id="konten">,
 *    satu <h1>, tidak ada <img> tanpa atribut alt)
 *  - Redirect rute pendek (307/308 ke tujuan yang benar)
 *  - /robots.txt, /sitemap.xml, /manifest.webmanifest, /icon.svg, /apple-icon, /opengraph-image (200)
 *  - Header keamanan (X-Content-Type-Options, Referrer-Policy, X-Frame-Options, Permissions-Policy)
 *  - 404 kustom untuk /id/tidak-ada dan /ids (status 404)
 *  - /api/segment GET -> 405, dan POST tanpa endpoint -> 503 (dilewati bila EXPECT_LIVE=1)
 */

const BASE = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const EXPECT_LIVE = process.env.EXPECT_LIVE === "1";

const PAGES = [
  "",
  "/demo",
  "/riset",
  "/riset/dataset",
  "/riset/metode",
  "/riset/eksperimen",
  "/riset/hasil",
  "/riset/batasan",
  "/tentang",
  "/laporan",
];

const REDIRECTS = [
  ["/", "/id"],
  ["/demo", "/id/demo"],
  ["/laporan", "/id/laporan"],
  ["/riset", "/id/riset"],
  ["/riset/dataset", "/id/riset/dataset"],
  ["/tentang", "/id/tentang"],
];

const ASSETS = [
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
  "/icon.svg",
  "/apple-icon",
  "/opengraph-image",
];

const failures = [];
const ok = (msg) => console.log(`  OK  ${msg}`);
const fail = (msg) => {
  console.error(`FAIL  ${msg}`);
  failures.push(msg);
};

async function run() {
  console.log(`RoadLens smoke test -> ${BASE}\n`);

  const titles = new Map();

  /* 1. Halaman ID & EN */
  for (const locale of ["id", "en"]) {
    for (const suffix of PAGES) {
      const route = `/${locale}${suffix}`;
      const res = await fetch(`${BASE}${route}`, { redirect: "manual" });
      if (res.status !== 200) {
        fail(`${route}: status ${res.status} (harus 200)`);
        continue;
      }
      const html = await res.text();
      const titleMatch = /<title[^>]*>([^<]+)<\/title>/i.exec(html);
      const title = titleMatch?.[1]?.trim() || "";
      if (!title) fail(`${route}: <title> kosong`);
      else if (titles.has(title)) fail(`${route}: <title> duplikat dengan ${titles.get(title)}: "${title}"`);
      else titles.set(title, route);

      if (!/rel="canonical"/i.test(html)) fail(`${route}: tidak ada link canonical`);
      if (!/property="og:image"/i.test(html)) fail(`${route}: tidak ada og:image`);
      if (!/id="konten"/i.test(html)) fail(`${route}: tidak ada <main id="konten">`);

      const h1s = html.match(/<h1[\s>]/gi) || [];
      if (h1s.length !== 1) fail(`${route}: jumlah <h1> = ${h1s.length} (harus 1)`);

      const imgs = html.match(/<img\b[^>]*>/gi) || [];
      const noAlt = imgs.filter((tag) => !/\balt\s*=/i.test(tag));
      if (noAlt.length > 0) fail(`${route}: ${noAlt.length} <img> tanpa atribut alt`);

      /* header keamanan cukup dicek sekali per locale root */
      if (suffix === "") {
        for (const [hdr, expected] of [
          ["x-content-type-options", "nosniff"],
          ["referrer-policy", "strict-origin-when-cross-origin"],
          ["x-frame-options", "SAMEORIGIN"],
          ["permissions-policy", "camera=(self)"],
        ]) {
          const val = res.headers.get(hdr) || "";
          if (!val.toLowerCase().includes(expected.toLowerCase())) {
            fail(`${route}: header ${hdr} = "${val}" (tidak memuat "${expected}")`);
          }
        }
        if (res.headers.get("x-powered-by")) fail(`${route}: x-powered-by masih muncul`);
      }

      ok(`${route} (200, "${title}")`);
    }
  }

  /* 2. Redirect rute pendek */
  for (const [from, to] of REDIRECTS) {
    const res = await fetch(`${BASE}${from}`, { redirect: "manual" });
    const loc = res.headers.get("location") || "";
    const okStatus = res.status === 307 || res.status === 308;
    const okLoc = loc === to || loc === `${BASE}${to}`;
    if (okStatus && okLoc) ok(`redirect ${from} -> ${to} (${res.status})`);
    else fail(`redirect ${from}: status=${res.status} location="${loc}" (harus ${to})`);
  }

  /* 3. Aset identitas & SEO */
  for (const asset of ASSETS) {
    const res = await fetch(`${BASE}${asset}`);
    if (res.status === 200) ok(`${asset} (200, ${res.headers.get("content-type")})`);
    else fail(`${asset}: status ${res.status} (harus 200)`);
  }

  /* 4. Halaman 404 */
  for (const missing of ["/id/tidak-ada", "/ids"]) {
    const res = await fetch(`${BASE}${missing}`, { redirect: "manual" });
    const html = await res.text();
    if (res.status === 404 && /RoadLens/i.test(html)) ok(`404 ${missing} (status 404, kustom)`);
    else fail(`404 ${missing}: status=${res.status}, memuat RoadLens=${/RoadLens/i.test(html)}`);
  }

  /* 5. API segment */
  const getApi = await fetch(`${BASE}/api/segment`, { method: "GET" });
  if (getApi.status === 405) ok("GET /api/segment -> 405");
  else fail(`GET /api/segment -> ${getApi.status} (harus 405)`);

  if (!EXPECT_LIVE) {
    const fd = new FormData();
    fd.append("image", new Blob(["fake"], { type: "image/jpeg" }), "test.jpg");
    const postApi = await fetch(`${BASE}/api/segment`, { method: "POST", body: fd });
    const json = await postApi.json().catch(() => ({}));
    if (postApi.status === 503 && json.error === "not_configured") {
      ok("POST /api/segment tanpa endpoint -> 503 not_configured");
    } else {
      fail(`POST /api/segment tanpa endpoint -> ${postApi.status} ${JSON.stringify(json)}`);
    }
  } else {
    console.log(" SKIP POST /api/segment 503 check (EXPECT_LIVE=1)");
  }

  /* 6. API laporan CRUD lifecycle (dan bersihkan kembali setelah uji) */
  const listBefore = await fetch(`${BASE}/api/reports`);
  if (listBefore.status === 200) ok("GET /api/reports -> 200");
  else fail(`GET /api/reports -> ${listBefore.status}`);

  const createRes = await fetch(`${BASE}/api/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source: "sample",
      model: "yolo26n-seg",
      variant: "improved",
      photoName: "smoke.webp",
      thumbnail: "/img/newport-whitepit-lane-pot-hole-3.webp",
      classes: ["D40", "D20"],
      instanceCount: 2,
      areaRatio: 0.109,
      worstSeverity: "high",
      location: { address: "Uji asap RoadLens", lat: -6.9025, lng: 107.6186 },
      reporter: { name: "Smoke", contact: "" },
      notes: "Data uji otomatis (akan dihapus).",
    }),
  });
  const createdJson = await createRes.json().catch(() => ({}));
  const tid = createdJson.report?.id;
  if (createRes.status === 201 && tid) {
    ok(`POST /api/reports -> 201 (${tid})`);
    const patchRes = await fetch(`${BASE}/api/reports/${encodeURIComponent(tid)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "verified" }),
    });
    const patchedJson = await patchRes.json().catch(() => ({}));
    if (patchRes.status === 200 && patchedJson.report?.status === "verified") {
      ok(`PATCH /api/reports/${tid} -> verified`);
    } else {
      fail(`PATCH /api/reports/${tid} -> ${patchRes.status}`);
    }
    const delRes = await fetch(`${BASE}/api/reports/${encodeURIComponent(tid)}`, { method: "DELETE" });
    if (delRes.status === 200) ok(`DELETE /api/reports/${tid} -> 200 (dibersihkan)`);
    else fail(`DELETE /api/reports/${tid} -> ${delRes.status}`);
  } else {
    fail(`POST /api/reports -> ${createRes.status} ${JSON.stringify(createdJson)}`);
  }

  console.log("");
  if (failures.length) {
    console.error(`${failures.length} pemeriksaan gagal.`);
    process.exit(1);
  }
  console.log("Semua pemeriksaan smoke test lolos.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
