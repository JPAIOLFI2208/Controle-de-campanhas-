'use client';

import { Sidebar } from '@/components/wizard/Sidebar';
import { useWizardStore } from '@/store/wizardStore';
import { Step0Cliente } from '@/components/wizard/steps/Step0Cliente';
import { Step1Identificacao } from '@/components/wizard/steps/Step1Identificacao';
import { Step2CampaignDefinition } from '@/components/wizard/steps/Step2CampaignDefinition';
import { Step3IdForms } from '@/components/wizard/steps/Step3IdForms';
import { Step4MqlDefinition } from '@/components/wizard/steps/Step4MqlDefinition';
import { Step5LaunchGoals } from '@/components/wizard/steps/Step5LaunchGoals';
import { Step6PrismDefinition } from '@/components/wizard/steps/Step6PrismDefinition';
import { Step7Conclusion } from '@/components/wizard/steps/Step7Conclusion';
import type { StepKey } from '@/types/wizard';

const STEP_COMPONENTS: Record<StepKey, () => React.JSX.Element | null> = {
  0: Step0Cliente,
  1: Step1Identificacao,
  2: Step2CampaignDefinition,
  3: Step3IdForms,
  4: Step4MqlDefinition,
  5: Step5LaunchGoals,
  6: Step6PrismDefinition,
  7: Step7Conclusion,
};

export function WizardShell() {
  const currentStep = useWizardStore((s) => s.currentStep);
  const StepComponent = STEP_COMPONENTS[currentStep];

  return (
    <>
      <Sidebar />
      <main className="main">
        <StepComponent />
      </main>
    </>
  );
}
