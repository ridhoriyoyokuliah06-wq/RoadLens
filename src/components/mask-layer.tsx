"use client";

import type { DamageClass, Detection } from "@/lib/types";
import { CLASS_META } from "@/lib/samples";
import { CLASS_ORDER, dec, pct, severityLabel } from "@/lib/ui";

type Props = {
  width: number;
  height: number;
  instances: Detection[];
  opacity: number;
  showBox: boolean;
  showLabels: boolean;
  locale: "id" | "en";
  activeId?: string | null;
  onHover?: (id: string | null) => void;
};

export function MaskLayer({
  width,
  height,
  instances,
  opacity,
  showBox,
  showLabels,
  locale,
  activeId,
  onHover,
}: Props) {
  return (
    <>
      <svg
        className="stage__svg"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {instances.map((d) => {
          const color = CLASS_META[d.cls].color;
          const dim = activeId && activeId !== d.id ? 0.35 : 1;
          if (d.shape.kind === "polygon") {
            const pts = d.shape.points
              .map(([x, y]) => `${(x * width).toFixed(1)},${(y * height).toFixed(1)}`)
              .join(" ");
            return (
              <g key={d.id} opacity={dim}>
                <polygon points={pts} fill={color} fillOpacity={opacity} />
                <polygon
                  points={pts}
                  fill="none"
                  stroke={color}
                  strokeWidth={Math.max(2, width * 0.0022)}
                  strokeOpacity={0.95}
                />
                {showBox && (
                  <rect
                    x={d.bbox[0] * width}
                    y={d.bbox[1] * height}
                    width={d.bbox[2] * width}
                    height={d.bbox[3] * height}
                    fill="none"
                    stroke={color}
                    strokeWidth={Math.max(2, width * 0.0018)}
                    strokeDasharray={`${width * 0.012} ${width * 0.008}`}
                    strokeOpacity={0.9}
                  />
                )}
              </g>
            );
          }
          const pts = d.shape.points
            .map(([x, y]) => `${(x * width).toFixed(1)},${(y * height).toFixed(1)}`)
            .join(" ");
          const sw = Math.max(4, d.shape.width * width);
          return (
            <g key={d.id} opacity={dim}>
              <polyline
                points={pts}
                fill="none"
                stroke={color}
                strokeWidth={sw * 2.1}
                strokeOpacity={Math.min(0.42, opacity)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={pts}
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeOpacity={Math.min(1, opacity + 0.35)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {showBox && (
                <rect
                  x={d.bbox[0] * width}
                  y={d.bbox[1] * height}
                  width={d.bbox[2] * width}
                  height={d.bbox[3] * height}
                  fill="none"
                  stroke={color}
                  strokeWidth={Math.max(2, width * 0.0018)}
                  strokeDasharray={`${width * 0.012} ${width * 0.008}`}
                  strokeOpacity={0.9}
                />
              )}
            </g>
          );
        })}
      </svg>

      {showLabels &&
        instances.map((d) => (
          <span
            key={d.id}
            className="tag"
            style={{
              left: `${Math.min(92, Math.max(1, d.bbox[0] * 100))}%`,
              top: `${Math.max(1, d.bbox[1] * 100)}%`,
              background: CLASS_META[d.cls].color,
              opacity: activeId && activeId !== d.id ? 0.4 : 1,
            }}
            onMouseEnter={() => onHover?.(d.id)}
            onMouseLeave={() => onHover?.(null)}
          >
            {d.cls} {dec(d.conf, 2, locale)}
          </span>
        ))}
    </>
  );
}

export function ClassLegend({
  instances,
  locale,
  compact,
}: {
  instances: Detection[];
  locale: "id" | "en";
  compact?: boolean;
}) {
  const present = CLASS_ORDER.filter((c) => instances.some((d) => d.cls === c));
  if (!present.length) return null;
  return (
    <div className={compact ? "legend legend--compact" : "legend"}>
      {present.map((c) => {
        const items = instances.filter((d) => d.cls === c);
        const maxArea = Math.max(...items.map((d) => d.areaRatio));
        return (
          <span key={c} className="legend__item">
            <i style={{ background: CLASS_META[c].color }} />
            <b>{c}</b> {CLASS_META[c][locale]}
            {!compact && (
              <em>
                {items.length}× · {pct(maxArea, 1, locale)} · {severityLabel(items[0].severity, locale)}
              </em>
            )}
          </span>
        );
      })}
    </div>
  );
}

export type { DamageClass };
