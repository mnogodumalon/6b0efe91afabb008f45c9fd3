import { useMemo } from 'react';
import { IconCalendarEvent, IconMapPin, IconArmchair } from '@tabler/icons-react';
import { PublicShell } from '@/components/PublicShell';
import { LoadProblem } from '@/components/blocks/LoadProblem';
import { usePublicPage } from '@/lib/journey/usePublicPage';
import { useLiveList, fieldText, fieldNumber, fieldDate, fieldRef, fieldLookup } from '@/lib/journey';
import { tx } from '@/i18n';

export default function Startseite() {
  const pg = usePublicPage('startseite');
  const shows = useLiveList(pg.port, 'auffuehrungen', { intervalMs: 30000 });
  const seats = useLiveList(pg.port, 'gebuchte_plaetze', { intervalMs: 30000 });

  const rows = useMemo(() => {
    const booked: Record<string, number> = {};
    for (const s of seats.records) {
      const ref = fieldRef(s, 'auffuehrung');
      if (ref) booked[ref] = (booked[ref] ?? 0) + 1;
    }
    return [...shows.records]
      .sort((a, b) => (fieldDate(a, 'beginn') ?? '').localeCompare(fieldDate(b, 'beginn') ?? ''))
      .map(r => {
        const total = fieldNumber(r, 'anzahl_plaetze') ?? 0;
        const left = total - (booked[r.id] ?? 0);
        const free = left > 0 ? left : 0;
        return {
          id: r.id,
          title: fieldText(r, 'titel'),
          when: fieldText(r, 'beginn'),
          place: fieldText(r, 'ort'),
          total,
          free,
          soldOut: fieldLookup(r, 'status')?.key === 'ausverkauft' || free === 0,
        };
      });
  }, [shows.records, seats.records]);

  if (pg.status === 'loading') return <PublicShell loading />;
  if (pg.status !== 'ready') return <PublicShell unavailable />;

  const failed = (!shows.loaded && shows.error) || (!seats.loaded && seats.error);
  const loaded = shows.loaded && seats.loaded;

  return (
    <PublicShell title={pg.title} description={pg.description}>
      {failed ? (
        <LoadProblem onRetry={() => { void shows.reload(); void seats.reload(); }} />
      ) : !loaded ? (
        <p className="text-sm text-muted-foreground">{tx('Lädt …')}</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{tx('Aktuell sind keine Aufführungen geplant.')}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map(r => (
            <li key={r.id} className="rounded-xl border border-border p-4 overflow-hidden">
              <h2 className="text-base font-semibold">{r.title}</h2>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <IconCalendarEvent size={16} className="shrink-0" />
                  {r.when}
                </span>
                {r.place && (
                  <span className="inline-flex items-center gap-1.5">
                    <IconMapPin size={16} className="shrink-0" />
                    {r.place}
                  </span>
                )}
              </div>
              <div className={`mt-3 inline-flex items-center gap-1.5 text-sm font-medium ${r.soldOut ? 'text-red-600' : 'text-emerald-600'}`}>
                <IconArmchair size={16} className="shrink-0" />
                {r.soldOut ? tx('Ausverkauft') : tx`${r.free} von ${r.total} Plätzen frei`}
              </div>
            </li>
          ))}
        </ul>
      )}
    </PublicShell>
  );
}
