import type { Auffuehrungen, Reservierungen, GebuchtePlaetze } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface AuffuehrungenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Auffuehrungen;
  /** 1:N „Reservierungen" (auffuehrung): VOLLE Liste — der Block filtert auf diesen Record. */
  reservierungenList: Reservierungen[];
  /** Zeilen-Klick → overlay.push auf das Reservierungen-Detail (nie der Edit-Dialog). */
  onOpenReservierungen: (record: Reservierungen) => void;
  /** Kontextuelles „+": öffnet den Reservierungen-Dialog mit diesem Record vorgesetzt. */
  onAddReservierungen?: () => void;
  /** 1:N „Gebuchte Plätze" (auffuehrung): VOLLE Liste — der Block filtert auf diesen Record. */
  gebuchtePlaetzeList: GebuchtePlaetze[];
  /** Zeilen-Klick → overlay.push auf das GebuchtePlaetze-Detail (nie der Edit-Dialog). */
  onOpenGebuchtePlaetze: (record: GebuchtePlaetze) => void;
  /** Kontextuelles „+": öffnet den GebuchtePlaetze-Dialog mit diesem Record vorgesetzt. */
  onAddGebuchtePlaetze?: () => void;
}

export function AuffuehrungenDetails({
  record,
  reservierungenList,
  onOpenReservierungen,
  onAddReservierungen,
  gebuchtePlaetzeList,
  onOpenGebuchtePlaetze,
  onAddGebuchtePlaetze,
}: AuffuehrungenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('auffuehrungen', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('auffuehrungen', 'beginn')} value={record.fields.beginn} format="datetime" />
        <RecordField label={fieldLabel('auffuehrungen', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('auffuehrungen', 'anzahl_plaetze')} value={record.fields.anzahl_plaetze} format="text" />
        <RecordField label={fieldLabel('auffuehrungen', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('auffuehrungen', 'hinweise')} value={record.fields.hinweise} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('reservierungen')}
        items={reservierungenList.filter(r => extractRecordId(r.fields.auffuehrung) === record.record_id)}
        map={r => ({ name: displayNameOf('reservierungen', r.fields as Record<string, unknown>) || appLabel('reservierungen'), meta: displayPart(r.fields.bezahlt_am) })}
        onOpen={onOpenReservierungen}
        onAdd={onAddReservierungen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('gebuchte_plaetze')}
        items={gebuchtePlaetzeList.filter(r => extractRecordId(r.fields.auffuehrung) === record.record_id)}
        map={r => ({ name: displayNameOf('gebuchte_plaetze', r.fields as Record<string, unknown>) || appLabel('gebuchte_plaetze'), meta: undefined })}
        onOpen={onOpenGebuchtePlaetze}
        onAdd={onAddGebuchtePlaetze}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.AUFFUEHRUNGEN} recordId={record.record_id} readOnly={!perms.canWrite('auffuehrungen')} />
    </>
  );
}
