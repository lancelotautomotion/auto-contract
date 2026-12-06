import type { Metadata } from 'next';
import { SignUp } from '@clerk/nextjs';
import { Suspense } from 'react';
import AuthShell from '@/components/public/auth/AuthShell';
import { authAppearance } from '@/components/public/auth/appearance';
import PlanIntentSetter from '../PlanIntentSetter';

export const metadata: Metadata = {
  title: 'Inscription — 30 jours gratuits',
  description: "Créez votre compte Kordia et automatisez vos contrats de location saisonnière. 30 jours gratuits, sans carte bancaire.",
};

export default function SignUpPage() {
  return (
    <AuthShell mode="sign-up">
      <Suspense><PlanIntentSetter /></Suspense>
      <SignUp appearance={authAppearance} />
    </AuthShell>
  );
}
