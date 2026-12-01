/**
 * Reservierung stornieren — 3-Schritt-Wizard.
 * Steps: 1) Reservierung per Code wählen → 2) Stornierung bestätigen (Platz der Reservierung wählen) → 3) Prüfen & stornieren.
 * Reads: reservierungen, gebuchte_plaetze. Writes: reservierungen.status, gebuchte_plaetze.status (via useReservierungStornierenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldNumber } from '@/lib/journey';
import { useReservierungStornierenFlow } from '@/lib/journey/flows/ReservierungStornieren';
import { tx } from '@/i18n';

export default function ReservierungStornierenPage() {
  const [step, setStep] = useState(1);
  const flow = useReservierungStornierenFlow({
    steps: { reservierungen: 1, gebuchte_plaetze: 2 },
    items: {
      reservierungen: (r, ctx) => ({
        id: r.id,
        title: fieldText(r, 'reservierungscode'),
        subtitle: `${fieldText(r, 'besucher_vorname')} ${fieldText(r, 'besucher_nachname')} · ${ctx.ref('auffuehrung') ?? ''}`.trim(),
        status: fieldLookup(r, 'status')?.label,
      }),
      gebuchte_plaetze: r => ({
        id: r.id,
        title: tx`Reihe ${fieldText(r, 'reihe')}, Platz ${fieldNumber(r, 'sitznummer') ?? '?'}`,
        subtitle: fieldLookup(r, 'preiskategorie')?.label,
        status: fieldLookup(r, 'status')?.label,
      }),
    },
  });

  const reservierungId = flow.targets.reservierungen.selectedId;
  const reservierung = flow.targets.reservierungen.record;
  const result = flow.submit.result;

  return (
    <IntentWizardShell
      title={tx('Reservierung stornieren')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine Reservierung stornieren, damit ihre Plätze wieder frei werden.'),
        needs: [tx('Reservierungscode oder Name des Besuchers')],
      }}
    >
      <WizardStep label={tx('Reservierung')} description={tx('Suche die Reservierung über ihren Code oder den Namen.')}>
        <EntitySelectStep
          {...flow.picks.reservierungen.select}
          {...flow.pick('reservierungen')}
          searchPlaceholder={tx('Code oder Name …')}
        />
      </WizardStep>

      <WizardStep label={tx('Bestätigen')} description={tx('Prüfe die Reservierung und wähle den Platz, der frei werden soll.')}>
        {reservierungId ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-muted p-4 overflow-hidden">
              <p className="text-xs text-muted-foreground">{tx('Diese Reservierung wird storniert')}</p>
              <p className="font-semibold truncate">
                {reservierung ? fieldText(reservierung, 'reservierungscode') : flow.picks.reservierungen.labelOf(reservierungId)}
              </p>
              {reservierung && (
                <p className="text-sm text-muted-foreground truncate">
                  {fieldText(reservierung, 'besucher_vorname')} {fieldText(reservierung, 'besucher_nachname')}
                </p>
              )}
            </div>
            <EntitySelectStep
              {...flow.picks.gebuchte_plaetze.select}
              {...flow.pick('gebuchte_plaetze')}
              searchPlaceholder={tx('Reihe …')}
              emptyText={tx('Diese Reservierung hat keine aktiven Plätze mehr.')}
            />
            <StepNav
              onBack={() => setStep(1)}
              onNext={() => flow.validateStep(2)}
              nextStepLabel={tx('Prüfen')}
            />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            confirmLabel={tx('Jetzt stornieren')}
            whatHappensNext={tx('Die Reservierung und der gewählte Platz werden auf „storniert“ gesetzt und der Platz wird wieder frei.')}
          />
        )}
      </WizardStep>

      {result && (
        <SuccessStep
          result={result}
          forms={flow.formList}
          submit={flow.submit}
          title={tx('Reservierung storniert')}
          verb="updated"
          facts={[
            {
              label: tx('Status der Reservierung'),
              value: (result.records.reservierungen && fieldLookup(result.records.reservierungen, 'status')?.label) || tx('Storniert'),
            },
            {
              label: tx('Status des Platzes'),
              value: (result.records.gebuchte_plaetze && fieldLookup(result.records.gebuchte_plaetze, 'status')?.label) || tx('Storniert'),
            },
          ]}
          undo={flow.undo}
          next={[{ label: tx('Zum Dashboard'), href: '#/' }]}
          whatHappensNext={tx('Der Platz ist wieder frei und kann neu vergeben werden.')}
        />
      )}
    </IntentWizardShell>
  );
}
