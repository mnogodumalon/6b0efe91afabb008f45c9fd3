import type { GebuchtePlaetze, Reservierungen, Auffuehrungen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface GebuchtePlaetzeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: GebuchtePlaetze;
  /** N:1-Ziel „Reservierungen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  reservierungenList: Reservierungen[];
  /** Klick auf die Reservierungen-Relation → overlay.push auf dessen Detail. */
  onOpenReservierungen?: (record: Reservierungen) => void;
  /** N:1-Ziel „Auffuehrungen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  auffuehrungenList: Auffuehrungen[];
  /** Klick auf die Auffuehrungen-Relation → overlay.push auf dessen Detail. */
  onOpenAuffuehrungen?: (record: Auffuehrungen) => void;
}

export function GebuchtePlaetzeDetails({
  record,
  reservierungenList,
  onOpenReservierungen,
  auffuehrungenList,
  onOpenAuffuehrungen,
}: GebuchtePlaetzeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const reservierungTarget = reservierungenList.find(r => r.record_id === extractRecordId(record.fields.reservierung));
  const auffuehrungTarget = auffuehrungenList.find(r => r.record_id === extractRecordId(record.fields.auffuehrung));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('gebuchte_plaetze', 'reihe')} value={record.fields.reihe} format="text" />
        <RecordField label={fieldLabel('gebuchte_plaetze', 'sitznummer')} value={record.fields.sitznummer} format="text" />
        <RecordField label={fieldLabel('gebuchte_plaetze', 'preiskategorie')} value={record.fields.preiskategorie} format="pill" />
        <RecordField label={fieldLabel('gebuchte_plaetze', 'einzelpreis')} value={record.fields.einzelpreis} format="text" />
        <RecordField label={fieldLabel('gebuchte_plaetze', 'status')} value={record.fields.status} format="pill" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('gebuchte_plaetze', 'reservierung')}
          name={reservierungTarget ? (displayNameOf('reservierungen', reservierungTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[reservierungTarget?.fields.email, reservierungTarget?.fields.telefon].filter(Boolean).join(' · ') || undefined}
          onClick={reservierungTarget && onOpenReservierungen ? () => onOpenReservierungen!(reservierungTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('gebuchte_plaetze', 'auffuehrung')}
          name={auffuehrungTarget ? (displayNameOf('auffuehrungen', auffuehrungTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[auffuehrungTarget?.fields.ort].filter(Boolean).join(' · ') || undefined}
          onClick={auffuehrungTarget && onOpenAuffuehrungen ? () => onOpenAuffuehrungen!(auffuehrungTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.GEBUCHTE_PLAETZE} recordId={record.record_id} readOnly={!perms.canWrite('gebuchte_plaetze')} />
    </>
  );
}
