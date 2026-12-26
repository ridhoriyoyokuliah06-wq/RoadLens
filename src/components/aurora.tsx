/**
 * Latar cahaya Aurora / Mesh Gradient halus yang diselaraskan dengan palet RoadLens
 * (blueprint cobalt, teal sensor jalan, amber-ochre lampu natrium, dan stone).
 *
 * Murni HTML + CSS GPU-composited (`transform`), tanpa dependensi runtime tambahan,
 * non-interaktif (`aria-hidden`, `pointer-events: none`), dan berhenti otomatis
 * pada `prefers-reduced-motion: reduce` serta disembunyikan saat cetak (`@media print`).
 */
export function Aurora({
  tone = "dark",
  parallax = true,
}: {
  tone?: "dark" | "light" | "subtle";
  parallax?: boolean;
}) {
  return (
    <div
      className={`aurora aurora--${tone}`}
      aria-hidden="true"
      data-parallax={parallax ? "0.14" : undefined}
      data-parallax-max={parallax ? "36" : undefined}
    >
      <span className="aurora__orb aurora__orb--1" />
      <span className="aurora__orb aurora__orb--2" />
      <span className="aurora__orb aurora__orb--3" />
    </div>
  );
}
