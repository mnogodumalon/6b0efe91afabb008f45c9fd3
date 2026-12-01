import { useMemo, useState } from 'react';
import { format, subMinutes } from 'date-fns';
import { IconAlertTriangle, IconSearch, IconTicket, IconCheck, IconX, IconPlus } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { DashboardGrid } from '@/components/DashboardGrid';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { extractRecordId } from '@/services/livingAppsService';
import { formatDate, formatCurrency, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import type { EnrichedReservierungen } from '@/types/enriched';

type StateFilter = 'alle' | 'offen' | 'verfallen' | 'bezahlt';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { auffuehrungen, gebuchtePlaetze } = data;
  const clock = useClock();

  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<StateFilter>('alle');
  const [showFilter, setShowFilter] = useState<string | null>(null);

  const crud = useEntityCrud(data, {
    footer: (top: any) => {
      if (top?.type !== 'reservierungen' || !top.record) return undefined;
      const r = top.record as EnrichedReservierungen;
      if (lookupKey(r.fields.status) !== 'reserviert') return undefined;
      return { label: tx('Bezahlt abhaken'), onClick: () => crud.reservierungen.openEdit(r) };
    },
  });
  const enrichedReservierungen = crud.enriched.reservierungen;

  const beginnById = useMemo(() => {
    const m = new Map<string, string>();
    auffuehrungen.forEach(a => { if (a.fields.beginn) m.set(a.record_id, a.fields.beginn); });
    return m;
  }, [auffuehrungen]);

  const deadlineOf = (r: EnrichedReservierungen): Date | null => {
    const id = extractRecordId(r.fields.auffuehrung);
    const b = id ? beginnById.get(id) : undefined;
    return b ? subMinutes(new Date(b), 15) : null;
  };

  // effective state: stored status, or "verfallen" once the 15-minute deadline passed unpaid
  const stateOf = (r: EnrichedReservierungen): string => {
    const key = lookupKey(r.fields.status) ?? 'reserviert';
    if (key !== 'reserviert') return key;
    const d = deadlineOf(r);
    return d && clock >= d ? 'verfallen' : 'reserviert';
  };

  const seatsByRes = useMemo(() => {
    const m = new Map<string, string[]>();
    gebuchtePlaetze.forEach(g => {
      if (lookupKey(g.fields.status) !== 'aktiv') return;
      const id = extractRecordId(g.fields.reservierung);
      if (!id) return;
      const arr = m.get(id) ?? [];
      arr.push(`${g.fields.reihe ?? ''}${g.fields.sitznummer ?? ''}`);
      m.set(id, arr);
    });
    return m;
  }, [gebuchtePlaetze]);

  const shows = useMemo(() => {
    const bookedBy = new Map<string, number>();
    gebuchtePlaetze.forEach(g => {
      if (lookupKey(g.fields.status) !== 'aktiv') return;
      const id = extractRecordId(g.fields.auffuehrung);
      if (id) bookedBy.set(id, (bookedBy.get(id) ?? 0) + 1);
    });
    return [...auffuehrungen]
      .sort((a, b) => (a.fields.beginn ?? '').localeCompare(b.fields.beginn ?? ''))
      .map(a => {
        const total = a.fields.anzahl_plaetze ?? 0;
        const booked = bookedBy.get(a.record_id) ?? 0;
        return { a, total, booked, free: Math.max(0, total - booked) };
      });
  }, [auffuehrungen, gebuchtePlaetze]);

  const todayKey = format(clock, 'yyyy-MM-dd');
  const todayShow = shows.find(s => (s.a.fields.beginn ?? '').startsWith(todayKey));
  const nextShow = shows.find(s => (s.a.fields.beginn ?? '') > format(clock, "yyyy-MM-dd'T'HH:mm"));

  const states = enrichedReservierungen.map(r => ({ r, s: stateOf(r) }));
  const nOffen = states.filter(x => x.s === 'reserviert').length;
  const nVerfallen = states.filter(x => x.s === 'verfallen').length;
  const nBezahlt = states.filter(x => x.s === 'bezahlt').length;

  const q = query.trim().toLowerCase();
  const visible = states
    .filter(({ r, s }) => {
      if (stateFilter === 'offen' && s !== 'reserviert') return false;
      if (stateFilter === 'verfallen' && s !== 'verfallen') return false;
      if (stateFilter === 'bezahlt' && s !== 'bezahlt') return false;
      if (showFilter && extractRecordId(r.fields.auffuehrung) !== showFilter) return false;
      if (!q) return true;
      const hay = `${r.fields.reservierungscode ?? ''} ${r.fields.besucher_vorname ?? ''} ${r.fields.besucher_nachname ?? ''} ${r.fields.email ?? ''}`.toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => (a.s === 'reserviert' ? 0 : 1) - (b.s === 'reserviert' ? 0 : 1));

  const expiredUnmarked = states.filter(x => x.s === 'verfallen' && lookupKey(x.r.fields.status) === 'reserviert');
  const todayOpen = todayShow
    ? states.filter(x => x.s === 'reserviert' && extractRecordId(x.r.fields.auffuehrung) === todayShow.a.record_id)
    : [];

  const nameOf = (r: EnrichedReservierungen) => `${r.fields.besucher_vorname ?? ''} ${r.fields.besucher_nachname ?? ''}`.trim();
  const stateWord = (s: string) => {
    if (s === 'bezahlt') return <span className="font-medium text-emerald-600">{tx('Bezahlt')}</span>;
    if (s === 'verfallen') return <span className="font-medium text-destructive">{tx('Verfallen')}</span>;
    if (s === 'storniert') return <span className="font-medium text-muted-foreground">{tx('Storniert')}</span>;
    return <span className="font-medium text-amber-600">{tx('Zu kassieren')}</span>;
  };
  const openRes = (id: string) => {
    const r = enrichedReservierungen.find(x => x.record_id === id);
    if (r) crud.reservierungen.openDetail(r);
  };
  const toPay = (r: EnrichedReservierungen) => crud.reservierungen.openEdit(r);

  const context = todayShow
    ? todayOpen.length > 0
      ? tx`Heute spielt „${todayShow.a.fields.titel ?? ''}“ — noch offen: ${namen(todayOpen.map(x => nameOf(x.r)))}.`
      : tx`Heute spielt „${todayShow.a.fields.titel ?? ''}“ — noch ${todayShow.free} Plätze frei, alles bezahlt.`
    : nextShow
      ? tx`Nächster Abend: „${nextShow.a.fields.titel ?? ''}“ am ${formatDate(nextShow.a.fields.beginn)} — noch ${nextShow.free} Plätze frei.`
      : tx`Keine anstehende Aufführung — pflege die Abende im Verein.`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{gruss(clock)}</h1>
          <p className="text-muted-foreground">{context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <a href="#/intents/reservierung-stornieren"><IconX size={16} className="shrink-0" /> {tx('Reservierung stornieren')}</a>
          </Button>
          {crud.auffuehrungen.canWrite && (
            <Button onClick={() => crud.auffuehrungen.openCreate({})}>
              <IconPlus size={16} className="shrink-0" /> {tx('Neue Aufführung')}
            </Button>
          )}
        </div>
      </div>

      <DashboardGrid
        variant="split"
        hero={expiredUnmarked.length > 0 && (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={{ label: tx('Prüfen & verfallen lassen'), onClick: () => crud.reservierungen.openEdit(expiredUnmarked[0].r) }}
          >
            <b>{namen(expiredUnmarked.map(x => nameOf(x.r)))}</b> {tx('haben 15 Minuten vor Beginn nicht bezahlt — die Plätze sind verfallen.')}
          </HeroBanner>
        )}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Zu kassieren')} value={nOffen}
              onClick={() => setStateFilter(f => f === 'offen' ? 'alle' : 'offen')} active={stateFilter === 'offen'}
            />
            <StatStripItem
              title={tx('Verfallen')} value={nVerfallen}
              onClick={() => setStateFilter(f => f === 'verfallen' ? 'alle' : 'verfallen')} active={stateFilter === 'verfallen'}
            />
            <StatStripItem
              title={tx('Bezahlt')} value={nBezahlt} tone="success"
              onClick={() => setStateFilter(f => f === 'bezahlt' ? 'alle' : 'bezahlt')} active={stateFilter === 'bezahlt'}
            />
          </StatStrip>
        }
        aside={
          <>
            <div className="overflow-hidden rounded-xl border bg-card p-4">
              <h2 className="mb-3 text-sm font-semibold">{tx('Freie Plätze je Abend')}</h2>
              <div className="space-y-2">
                {shows.map(({ a, total, booked, free }) => {
                  const active = showFilter === a.record_id;
                  const pct = total > 0 ? Math.min(100, Math.round((booked / total) * 100)) : 0;
                  return (
                    <div
                      key={a.record_id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setShowFilter(f => f === a.record_id ? null : a.record_id)}
                      onKeyDown={e => { if (e.key === 'Enter') setShowFilter(f => f === a.record_id ? null : a.record_id); }}
                      className={`cursor-pointer rounded-lg border p-3 transition-colors hover:bg-muted ${active ? 'border-primary bg-primary/5' : ''}`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="min-w-0 truncate text-sm font-medium">{a.fields.titel}</span>
                        <span className={`shrink-0 text-sm font-semibold ${free === 0 ? 'text-destructive' : ''}`}>
                          {free === 0 ? tx('Ausverkauft') : tx`${free} frei`}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {formatDate(a.fields.beginn)} · {booked}/{total}
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
                {shows.length === 0 && <p className="text-sm text-muted-foreground">{tx('Noch keine Aufführung angelegt.')}</p>}
              </div>
            </div>
            <WorkList
              title={todayShow ? tx('Heute noch zu bezahlen') : tx('Heute keine Aufführung')}
              items={todayOpen.map(({ r }) => ({
                id: r.record_id,
                title: nameOf(r),
                secondLine: <>{stateWord('reserviert')}<span className="text-muted-foreground"> · {r.fields.reservierungscode}</span></>,
                action: { label: tx('✓ Bezahlt'), onClick: () => toPay(r) },
              }))}
              onItemClick={openRes}
              empty={{ text: nextShow ? tx`Nächster Abend: ${nextShow.a.fields.titel ?? ''}, ${formatDate(nextShow.a.fields.beginn)}` : tx('Alles bezahlt.') }}
            />
          </>
        }
        primary={
          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="space-y-3 border-b p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-semibold"><IconTicket size={18} className="shrink-0" /> {tx('Abendkasse — Reservierung per Code finden')}</h2>
                {showFilter && (
                  <Button size="sm" variant="outline" onClick={() => setShowFilter(null)}>{tx('Alle Abende')}</Button>
                )}
              </div>
              <div className="relative">
                <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={tx('Reservierungscode oder Name eingeben …')}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="divide-y">
              {visible.map(({ r, s }) => {
                const seats = seatsByRes.get(r.record_id) ?? [];
                return (
                  <div key={r.record_id} className="flex flex-wrap items-center gap-3 p-3">
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => openRes(r.record_id)}>
                      <div className="truncate font-medium">{nameOf(r)} <span className="font-mono text-xs text-muted-foreground">{r.fields.reservierungscode}</span></div>
                      <div className="truncate text-sm">
                        {stateWord(s)}
                        <span className="text-muted-foreground"> · {r.auffuehrungName} · {seats.length > 0 ? seats.join(', ') : appLabel('gebuchte_plaetze')} · {formatCurrency(r.fields.gesamtpreis ?? 0)}</span>
                      </div>
                    </button>
                    {s === 'reserviert' && crud.reservierungen.canWrite && (
                      <Button size="sm" onClick={() => toPay(r)}>
                        <IconCheck size={16} className="shrink-0" /> {tx('Bezahlt abhaken')}
                      </Button>
                    )}
                  </div>
                );
              })}
              {visible.length === 0 && (
                <p className="p-6 text-center text-sm text-muted-foreground">{tx('Keine Reservierung gefunden.')}</p>
              )}
            </div>
          </div>
        }
      />
      {crud.surfaces}
    </div>
  );
}
