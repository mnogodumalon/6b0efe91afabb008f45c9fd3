import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Auffuehrungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    beginn?: string; // Format: YYYY-MM-DD oder ISO String
    ort?: string;
    anzahl_plaetze?: number;
    status?: LookupValue;
    hinweise?: string;
  };
}

export interface Reservierungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    auffuehrung?: RecordUrl; // applookup -> URL zu 'Auffuehrungen' Record
    besucher_vorname?: string;
    besucher_nachname?: string;
    email?: string;
    telefon?: string;
    anzahl_erwachsene?: number;
    anzahl_ermaessigt?: number;
    gesamtpreis?: number;
    freunde?: string;
    reservierungscode?: string;
    status?: LookupValue;
    bezahlt_am?: string; // Format: YYYY-MM-DD oder ISO String
    bemerkung?: string;
  };
}

export interface GebuchtePlaetze {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    reservierung?: RecordUrl; // applookup -> URL zu 'Reservierungen' Record
    auffuehrung?: RecordUrl; // applookup -> URL zu 'Auffuehrungen' Record
    reihe?: string;
    sitznummer?: number;
    preiskategorie?: LookupValue;
    einzelpreis?: number;
    status?: LookupValue;
  };
}

export const APP_IDS = {
  AUFFUEHRUNGEN: '6b0efe7c8d88a228bf463135',
  RESERVIERUNGEN: '6b0efe809fcbd3ecc32b788f',
  GEBUCHTE_PLAETZE: '6b0efe80bef71822cf50a81f',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'auffuehrungen': {
    status: [{ key: "offen", get label() { return lookupLabel('auffuehrungen', 'status', "offen") ?? "Offen"; } }, { key: "ausverkauft", get label() { return lookupLabel('auffuehrungen', 'status', "ausverkauft") ?? "Ausverkauft"; } }, { key: "abgesagt", get label() { return lookupLabel('auffuehrungen', 'status', "abgesagt") ?? "Abgesagt"; } }],
  },
  'reservierungen': {
    status: [{ key: "reserviert", get label() { return lookupLabel('reservierungen', 'status', "reserviert") ?? "Reserviert"; } }, { key: "bezahlt", get label() { return lookupLabel('reservierungen', 'status', "bezahlt") ?? "Bezahlt"; } }, { key: "storniert", get label() { return lookupLabel('reservierungen', 'status', "storniert") ?? "Storniert"; } }, { key: "verfallen", get label() { return lookupLabel('reservierungen', 'status', "verfallen") ?? "Verfallen"; } }],
  },
  'gebuchte_plaetze': {
    preiskategorie: [{ key: "erwachsene", get label() { return lookupLabel('gebuchte_plaetze', 'preiskategorie', "erwachsene") ?? "Erwachsene (14 Euro)"; } }, { key: "ermaessigt", get label() { return lookupLabel('gebuchte_plaetze', 'preiskategorie', "ermaessigt") ?? "Ermäßigt (9 Euro)"; } }],
    status: [{ key: "aktiv", get label() { return lookupLabel('gebuchte_plaetze', 'status', "aktiv") ?? "Aktiv"; } }, { key: "storniert", get label() { return lookupLabel('gebuchte_plaetze', 'status', "storniert") ?? "Storniert"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'auffuehrungen': {
    'titel': 'string/text',
    'beginn': 'date/datetimeminute',
    'ort': 'string/text',
    'anzahl_plaetze': 'number',
    'status': 'lookup/radio',
    'hinweise': 'string/textarea',
  },
  'reservierungen': {
    'auffuehrung': 'applookup/select',
    'besucher_vorname': 'string/text',
    'besucher_nachname': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'anzahl_erwachsene': 'number',
    'anzahl_ermaessigt': 'number',
    'gesamtpreis': 'number',
    'freunde': 'string/textarea',
    'reservierungscode': 'string/text',
    'status': 'lookup/select',
    'bezahlt_am': 'date/datetimeminute',
    'bemerkung': 'string/textarea',
  },
  'gebuchte_plaetze': {
    'reservierung': 'applookup/select',
    'auffuehrung': 'applookup/select',
    'reihe': 'string/text',
    'sitznummer': 'number',
    'preiskategorie': 'lookup/radio',
    'einzelpreis': 'number',
    'status': 'lookup/radio',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateAuffuehrungen = StripLookup<Auffuehrungen['fields']>;
export type CreateReservierungen = StripLookup<Reservierungen['fields']>;
export type CreateGebuchtePlaetze = StripLookup<GebuchtePlaetze['fields']>;