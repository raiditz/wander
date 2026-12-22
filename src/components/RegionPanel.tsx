import countries from 'world-countries';
import { X } from 'lucide-react';
import { CONTINENTS } from '../data/geography';
import type { RegionRef } from '../types/wander';

export function RegionPanel({ region, onClose, onOpenMap }: { region: RegionRef; onClose: () => void; onOpenMap: (r: RegionRef) => void }) {
  const c = (countries as any[]).find((x) => x.ccn3 === region.countryId);
  const continent = CONTINENTS.find((x) => x.id === region.continentId);
  const title = c?.name.common ?? region.countryName ?? continent?.name;
  const facts: [string, string | undefined][] = c ? [
    ['Capital', c.capital?.join(', ')],
    ['Area', `${c.area.toLocaleString()} km²`],
    ['Languages', Object.values(c.languages ?? {}).join(', ')],
    ['Currency', Object.values(c.currencies ?? {}).map((m: any) => m.name).join(', ')],
    ['Neighbours', String(c.borders?.length ?? 0)],
    ['Calling code', `${c.idd.root ?? ''}${c.idd.suffixes?.length === 1 ? c.idd.suffixes[0] : ''}`],
  ] : [];
  return (
    <aside className="absolute inset-x-3 bottom-3 z-30 max-h-[60vh] overflow-y-auto rounded-3xl bg-white p-5 text-ink shadow-2xl md:inset-x-auto md:right-6 md:top-6 md:bottom-auto md:w-[340px]">
      <button onClick={onClose} aria-label="Close" className="float-right"><X className="h-4 w-4" /></button>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-slate">
        {c ? `${c.name.official} is in ${c.subregion || c.region}${c.landlocked ? ' and has no coastline' : ''}.` : continent?.tagline}
      </p>
      <dl className="mt-4 space-y-2 text-sm">
        {facts.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-slate">{k}</dt><dd className="text-right font-medium">{v || 'None listed'}</dd></div>)}
      </dl>
      <button onClick={() => onOpenMap(region)} className="mt-4 rounded-full border border-mist px-4 py-2 text-sm font-medium">Open country page</button>
    </aside>
  );
}
