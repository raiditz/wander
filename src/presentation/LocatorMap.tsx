import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { getWorldCountryFeatures } from '../utils/cartography';
import { BASE_DELAY, EASE } from './primitives';

export interface MapPin {
  lat: number;
  lng: number;
  label?: string;
  primary?: boolean;
}

interface LocatorMapProps {
  fitTarget: GeoPermissibleObjects | undefined;
  highlightIds: string[];
  pins: MapPin[];
  projection?: 'mercator' | 'natural';
  rotate?: number;
  padding?: number;
  delay?: number;
  ariaLabel: string;
}

const W = 900;
const H = 620;

export const LocatorMap: React.FC<LocatorMapProps> = ({
  fitTarget,
  highlightIds,
  pins,
  projection = 'mercator',
  rotate = 0,
  padding = 90,
  delay = 0,
  ariaLabel,
}) => {
  const { pathGen, project, features } = useMemo(() => {
    const feats = getWorldCountryFeatures();
    const proj = projection === 'natural' ? geoNaturalEarth1().rotate([rotate, 0]) : geoMercator();
    if (fitTarget) {
      proj.fitExtent(
        [
          [padding, padding],
          [W - padding, H - padding],
        ],
        fitTarget
      );
    } else if (pins[0]) {
      proj.center([pins[0].lng, pins[0].lat]).scale(1200).translate([W / 2, H / 2]);
    }
    return {
      pathGen: geoPath(proj),
      project: (lng: number, lat: number) => proj([lng, lat]),
      features: feats,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitTarget, projection, rotate, padding, pins.length]);

  const hl = new Set(highlightIds);
  const base = BASE_DELAY + delay;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={ariaLabel} style={{ display: 'block' }}>
      <defs>
        <clipPath id="map-clip">
          <rect width={W} height={H} rx={26} />
        </clipPath>
      </defs>
      <g clipPath="url(#map-clip)">
        <rect width={W} height={H} fill="#dfe9fb" />
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: base }}>
          {features.map((f, i) => {
            const id = f.id != null ? String(f.id) : `f-${i}`;
            if (hl.has(id)) return null;
            const d = pathGen(f);
            return d ? <path key={id} d={d} fill="#ffffff" stroke="#c7d3e8" strokeWidth={0.8} /> : null;
          })}
        </motion.g>
        {features.map((f, i) => {
          const id = f.id != null ? String(f.id) : `f-${i}`;
          if (!hl.has(id)) return null;
          const d = pathGen(f);
          if (!d) return null;
          return (
            <g key={id}>
              <motion.path
                d={d}
                fill="#1e50ff"
                initial={{ fillOpacity: 0 }}
                animate={{ fillOpacity: 0.14 }}
                transition={{ duration: 1, delay: base + 0.9 }}
                stroke="none"
              />
              <motion.path
                d={d}
                fill="none"
                stroke="#1e50ff"
                strokeWidth={2.2}
                strokeLinejoin="round"
                initial={{ pathLength: 0 } as never}
                animate={{ pathLength: 1 } as never}
                transition={{ duration: 1.8, delay: base + 0.1, ease: EASE }}
              />
            </g>
          );
        })}
        {pins.map((p, i) => {
          const xy = project(p.lng, p.lat);
          if (!xy) return null;
          return (
            <motion.g
              key={`${p.lat}-${p.lng}-${i}`}
              transform={`translate(${xy[0]}, ${xy[1]})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: base + 1.1 + i * 0.08 }}
            >
              <circle
                r={p.primary ? 20 : 14}
                fill="#3ee0b4"
                className="animate-beacon"
                style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: 0.5 }}
              />
              <circle r={p.primary ? 8.5 : 6} fill="#3ee0b4" stroke="#fff" strokeWidth={3} />
              {p.label && (
                <text
                  x={p.primary ? 16 : 12}
                  y={5}
                  fontSize={p.primary ? 17 : 14}
                  fontWeight={600}
                  fill="#0c1b33"
                  stroke="#fff"
                  strokeWidth={5}
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  fontFamily="Bricolage Grotesque, Helvetica, Arial, sans-serif"
                >
                  {p.label}
                </text>
              )}
            </motion.g>
          );
        })}
      </g>
    </svg>
  );
};
