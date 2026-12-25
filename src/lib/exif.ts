/**
 * Pembaca koordinat GPS EXIF ringan untuk berkas JPEG (tanpa dependensi eksternal).
 * Mengembalikan `{ lat, lng }` dalam derajat desimal, atau `null` bila tidak ada tag GPS.
 */

function readUint16(view: DataView, offset: number, le: boolean): number {
  return view.getUint16(offset, le);
}

function readUint32(view: DataView, offset: number, le: boolean): number {
  return view.getUint32(offset, le);
}

function readRational(view: DataView, offset: number, le: boolean): number {
  const num = readUint32(view, offset, le);
  const den = readUint32(view, offset + 4, le);
  return den === 0 ? 0 : num / den;
}

function readGpsCoord(view: DataView, tiffStart: number, valOffset: number, le: boolean): number | null {
  const abs = tiffStart + valOffset;
  if (abs + 24 > view.byteLength) return null;
  const d = readRational(view, abs, le);
  const m = readRational(view, abs + 8, le);
  const s = readRational(view, abs + 16, le);
  const dec = d + m / 60 + s / 3600;
  return Number.isFinite(dec) ? dec : null;
}

export async function extractExifGps(file: File): Promise<{ lat: number; lng: number } | null> {
  if (file.type !== "image/jpeg") return null;
  try {
    const slice = await file.slice(0, 128 * 1024).arrayBuffer();
    const view = new DataView(slice);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) return null;

    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      if (marker === 0xffda) break; // Start of Scan
      const length = view.getUint16(offset + 2, false);
      if (marker === 0xffe1 && length >= 16) {
        // Cek header "Exif\0\0"
        if (
          view.getUint32(offset + 4, false) === 0x45786966 &&
          view.getUint16(offset + 8, false) === 0x0000
        ) {
          const tiffStart = offset + 10;
          const byteOrder = view.getUint16(tiffStart, false);
          const le = byteOrder === 0x4949;
          if (!le && byteOrder !== 0x4d4d) return null;

          const ifd0Offset = readUint32(view, tiffStart + 4, le);
          const ifd0Pos = tiffStart + ifd0Offset;
          if (ifd0Pos + 2 > view.byteLength) return null;

          const entryCount = readUint16(view, ifd0Pos, le);
          let gpsIfdOffset = 0;
          for (let i = 0; i < entryCount; i++) {
            const ePos = ifd0Pos + 2 + i * 12;
            if (ePos + 12 > view.byteLength) break;
            if (readUint16(view, ePos, le) === 0x8825) {
              gpsIfdOffset = readUint32(view, ePos + 8, le);
              break;
            }
          }
          if (!gpsIfdOffset) return null;

          const gpsPos = tiffStart + gpsIfdOffset;
          if (gpsPos + 2 > view.byteLength) return null;
          const gpsCount = readUint16(view, gpsPos, le);
          let latRef = "N";
          let lngRef = "E";
          let latOffset = 0;
          let lngOffset = 0;

          for (let i = 0; i < gpsCount; i++) {
            const ePos = gpsPos + 2 + i * 12;
            if (ePos + 12 > view.byteLength) break;
            const tag = readUint16(view, ePos, le);
            if (tag === 1) latRef = String.fromCharCode(view.getUint8(ePos + 8));
            else if (tag === 2) latOffset = readUint32(view, ePos + 8, le);
            else if (tag === 3) lngRef = String.fromCharCode(view.getUint8(ePos + 8));
            else if (tag === 4) lngOffset = readUint32(view, ePos + 8, le);
          }

          if (!latOffset || !lngOffset) return null;
          let lat = readGpsCoord(view, tiffStart, latOffset, le);
          let lng = readGpsCoord(view, tiffStart, lngOffset, le);
          if (lat === null || lng === null) return null;
          if (latRef === "S") lat = -lat;
          if (lngRef === "W") lng = -lng;
          if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) return null;
          return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
        }
      }
      offset += 2 + length;
    }
    return null;
  } catch {
    return null;
  }
}
