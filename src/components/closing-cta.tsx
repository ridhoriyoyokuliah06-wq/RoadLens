"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dict";
import { isAcceptableFile, prepareFile } from "@/lib/image";
import { Aurora } from "@/components/aurora";

const KEY = "roadlens:pending";

export function ClosingCta({ locale, t }: { locale: Locale; t: Dict["closing"] }) {
  const [name, setName] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function onPick(file: File | undefined) {
    if (!file) return;
    if (!isAcceptableFile(file)) {
      setErr(t.error);
      return;
    }
    setErr(null);
    setBusy(true);
    try {
      const p = await prepareFile(file, 1280, 0.8);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("read"));
        r.readAsDataURL(p.blob);
      });
      URL.revokeObjectURL(p.url);
      try {
        sessionStorage.setItem(KEY, dataUrl);
      } catch {
        /* storage full: the workspace still works on its own */
      }
      setName(file.name.length > 22 ? `${file.name.slice(0, 19)}…` : file.name);
      setReady(true);
    } catch {
      setErr(t.error);
    } finally {
      setBusy(false);
    }
  }

  function go() {
    if (!ready) return;
    router.push(`/${locale}/demo`);
  }

  return (
    <section className="closing" aria-label={locale === "id" ? "Mulai dari foto Anda" : "Start with your photo"}>
      <img
        className="closing__bg"
        src="/img/asphalt-cracks-42291397720.webp"
        width={1024}
        height={684}
        alt=""
        aria-hidden="true"
        loading="lazy"
        data-parallax="0.22"
        data-parallax-max="46"
      />
      <div className="closing__scrim" aria-hidden="true" />
      <Aurora tone="dark" />
      <div className="shell">
        <p className="closing__sentence">
          <span>{t.before}</span>
          <label className={`dropword ${name ? "dropword--filled" : ""}`}>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                void onPick(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
              aria-label={t.blank}
              disabled={busy}
            />
            {busy ? "…" : name ?? t.blank}
          </label>
          <span>{t.after}</span>
          <button type="button" className="closing__go" onClick={go} disabled={!ready} aria-disabled={!ready}>
            {t.button}
          </button>
        </p>
        <p className="closing__note">{t.note}</p>
        {err && <p className="closing__err">{err}</p>}
      </div>
    </section>
  );
}
