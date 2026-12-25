/**
 * Endpoint inferensi bersifat opsional dan HANYA dibaca di server.
 *
 * Selama kosong, situs memakai hasil contoh tersimpan di `samples.ts` dan setiap
 * permukaan yang menampilkannya berlabel CONTOH. Isi `MODEL_ENDPOINT` (disarankan)
 * atau `NEXT_PUBLIC_MODEL_ENDPOINT`, lalu halaman demo (server) meneruskan `IS_LIVE`
 * ke `<Workspace live={...}>` sebagai prop. Jangan mengimpor berkas ini dari komponen
 * klien: tanpa awalan NEXT_PUBLIC_, `process.env.MODEL_ENDPOINT` tidak ada di bundel peramban.
 */
export const MODEL_ENDPOINT =
  process.env.MODEL_ENDPOINT?.trim() ||
  process.env.NEXT_PUBLIC_MODEL_ENDPOINT?.trim() ||
  "";

export const IS_LIVE = MODEL_ENDPOINT.length > 0;

export const MODEL_NAME = "YOLO26n-seg";
export const MODEL_VERSION = "0.1.0";
