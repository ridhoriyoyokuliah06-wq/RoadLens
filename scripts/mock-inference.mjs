/**
 * Server inferensi tiruan (tanpa dependensi) untuk menguji mode LIVE secara lokal.
 *
 * Cara pakai (PowerShell):
 *   node scripts/mock-inference.mjs
 *   # di terminal lain:
 *   $env:MODEL_ENDPOINT="http://localhost:8787/segment"; npm run start
 *
 * Catatan: HANYA untuk pengujian alur integrasi /api/segment dan UI demo.
 * Hasil yang dikembalikan adalah contoh poligon tetap, bukan prediksi model nyata.
 */
import http from "node:http";

const PORT = Number(process.env.MOCK_PORT || 8787);

function sampleResult(model) {
  const improved = model !== "baseline";
  const instances = [
    {
      id: "m1",
      cls: "POT",
      conf: improved ? 0.91 : 0.78,
      areaRatio: 0.032,
      bbox: [0.3, 0.36, 0.28, 0.22],
      severity: "high",
      shape: {
        kind: "polygon",
        points: [
          [0.32, 0.46],
          [0.36, 0.39],
          [0.44, 0.36],
          [0.52, 0.39],
          [0.57, 0.47],
          [0.54, 0.55],
          [0.45, 0.58],
          [0.36, 0.55],
        ],
      },
    },
    {
      id: "m2",
      cls: "DEP",
      conf: improved ? 0.76 : 0.58,
      areaRatio: 0.074,
      bbox: [0.16, 0.26, 0.64, 0.48],
      severity: "mid",
      shape: {
        kind: "polygon",
        points: [
          [0.18, 0.48],
          [0.24, 0.34],
          [0.38, 0.27],
          [0.58, 0.28],
          [0.74, 0.39],
          [0.79, 0.54],
          [0.71, 0.69],
          [0.52, 0.74],
          [0.31, 0.71],
          [0.2, 0.6],
        ],
      },
    },
  ];

  if (improved) {
    instances.push({
      id: "m3",
      cls: "RUT",
      conf: 0.66,
      areaRatio: 0.011,
      bbox: [0.64, 0.12, 0.08, 0.54],
      severity: "low",
      shape: {
        kind: "stroke",
        width: 0.009,
        points: [
          [0.67, 0.14],
          [0.68, 0.26],
          [0.66, 0.39],
          [0.69, 0.52],
          [0.67, 0.64],
        ],
      },
    });
  }

  return {
    image: "upload.jpg",
    width: 1600,
    height: 1200,
    instances,
    meta: {
      model: "mock-yolo26n-seg",
      variant: improved ? "improved" : "baseline",
      ms: improved ? 43 : 39,
      source: "live",
      light: { luminance: 0.68, highlight: 0.032, shadow: 0.095, verdict: "pass" },
    },
  };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function extractModelField(raw, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType || "");
  if (!m) return "improved";
  const text = raw.toString("latin1");
  const match = /name="model"\r\n\r\n([a-zA-Z0-9_-]+)/.exec(text);
  return match?.[1] === "baseline" ? "baseline" : "improved";
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, mode: "mock" }));
    return;
  }

  if (req.method === "POST" && req.url === "/segment") {
    try {
      const body = await readBody(req);
      const model = extractModelField(body, req.headers["content-type"]);
      const payload = sampleResult(model);
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify(payload));
    } catch {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "mock_failed" }));
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "not_found" }));
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`RoadLens mock inference aktif di http://127.0.0.1:${PORT}/segment`);
});
