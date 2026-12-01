/**
 * Required-field messages — WRITTEN BY THE BUILD AGENT, never by a heuristic.
 *
 * The layer knows two things about an empty required field: that it is
 * required and what its label is. Out of that it can only say „„Anreise" ist
 * ein Pflichtfeld". What the person should do instead („Bitte einen Gast
 * auswählen.") is meaning, and meaning is the agent's: the Phase-2 orchestrator
 * writes one short instruction per required field — what is needed, not why — to
 * `.intents-staging/messages.json`, the integration step validates it against
 * the app metadata and renders it into the block below. Scaffold updates keep
 * the block. Do not edit outside the markers.
 *
 * Every door reads this and nothing else: `useStepForm` (flows and public
 * pages), the generated {Entity}Dialog and the public form's server-error line.
 * A field without a sentence falls back to the label sentence — never to a
 * bare „Dieses Feld ist erforderlich".
 *
 * Required fields per entity (from the base view):
 *   - auffuehrungen: titel (Bezeichnung des Abends), beginn (Datum und Beginn), anzahl_plaetze (Anzahl Plätze), status (Status)
 *   - reservierungen: auffuehrung (Aufführung), besucher_vorname (Vorname), besucher_nachname (Nachname), email (E-Mail), anzahl_erwachsene (Anzahl Erwachsene (14 Euro)), anzahl_ermaessigt (Anzahl ermäßigt (9 Euro)), reservierungscode (Reservierungscode), status (Status)
 *   - gebuchte_plaetze: reservierung (Reservierung), auffuehrung (Aufführung), reihe (Reihe), sitznummer (Sitznummer), preiskategorie (Preiskategorie), status (Status)
 */
import { t, tx } from '@/i18n';
import { labelOf, type EntityKey } from './rules';

/** The writable fields of each entity — the keys a message may address (generated). */
export interface MessageFields {
  "auffuehrungen": "titel" | "beginn" | "ort" | "anzahl_plaetze" | "status" | "hinweise";
  "reservierungen": "auffuehrung" | "besucher_vorname" | "besucher_nachname" | "email" | "telefon" | "anzahl_erwachsene" | "anzahl_ermaessigt" | "gesamtpreis" | "freunde" | "reservierungscode" | "status" | "bezahlt_am" | "bemerkung";
  "gebuchte_plaetze": "reservierung" | "auffuehrung" | "reihe" | "sitznummer" | "preiskategorie" | "einzelpreis" | "status";
}
export type MessageFieldKey<E extends EntityKey> = E extends keyof MessageFields ? MessageFields[E] : never;

export const REQUIRED_MESSAGES: { [E in EntityKey]?: Partial<Record<MessageFieldKey<E>, string>> } = {
  // <custom:messages>
  auffuehrungen: { titel: "Bitte die Bezeichnung des Abends eingeben.", beginn: "Bitte Datum und Beginn wählen.", anzahl_plaetze: "Bitte die Anzahl der Plätze eingeben.", status: "Bitte einen Status wählen." },
  reservierungen: { auffuehrung: "Bitte eine Aufführung auswählen.", besucher_vorname: "Bitte den Vornamen eingeben.", besucher_nachname: "Bitte den Nachnamen eingeben.", email: "Bitte die E-Mail-Adresse eingeben.", anzahl_erwachsene: "Bitte die Anzahl Erwachsene eingeben.", anzahl_ermaessigt: "Bitte die Anzahl ermäßigter Karten eingeben.", reservierungscode: "Bitte einen Reservierungscode eingeben.", status: "Bitte einen Status wählen." },
  gebuchte_plaetze: { reservierung: "Bitte eine Reservierung auswählen.", auffuehrung: "Bitte eine Aufführung auswählen.", reihe: "Bitte die Reihe eingeben.", sitznummer: "Bitte die Sitznummer eingeben.", preiskategorie: "Bitte die Preiskategorie wählen.", status: "Bitte einen Status wählen." },
  // </custom:messages>
};

/** The sentence shown when `key` of `entity` is required and empty — the
 *  agent's own text (translated at runtime like every page string), else the
 *  label sentence. Call it while rendering, not at module scope. */
export function requiredMessage(entity: EntityKey, key: string): string {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  if (own && own.trim()) return tx(own);
  return t('v_required', { label: labelOf(entity, key) });
}

/** True when the agent wrote a sentence for the field. */
export function hasOwnMessage(entity: EntityKey, key: string): boolean {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  return Boolean(own && own.trim());
}
