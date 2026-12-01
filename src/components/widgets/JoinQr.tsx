/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <StartseiteQr size="34vh" />   → #/public/startseite (one link for everybody)
 *   <PlatzReservierenQr size="34vh" />   → #/public/platz-reservieren (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „startseite“ — one link for everybody — Zeigt alle Aufführungen mit Datum, Ort und den noch freien Plätzen je Abend (Anzahl Plätze minus aktive gebuchte Plätze), ohne Daten einzelner Besucher. */
export function StartseiteQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="startseite" {...qr} />;
}
export function useStartseiteLink() {
  return usePublicPageLink('', null, 'startseite');
}

/** „platz-reservieren“ — one link for everybody — Besucher wählen eine offene Aufführung, sehen im Saalplan welche Plätze frei und welche belegt sind, klicken ihre Plätze an (höchstens 8) und geben je Platz Erw */
export function PlatzReservierenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="platz-reservieren" {...qr} />;
}
export function usePlatzReservierenLink() {
  return usePublicPageLink('', null, 'platz-reservieren');
}
