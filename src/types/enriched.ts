import type { GebuchtePlaetze, Reservierungen } from './app';

export type EnrichedReservierungen = Reservierungen & {
  auffuehrungName: string;
};

export type EnrichedGebuchtePlaetze = GebuchtePlaetze & {
  reservierungName: string;
  auffuehrungName: string;
};
