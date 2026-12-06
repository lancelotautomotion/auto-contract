import type { Metadata } from 'next';
import { SignIn } from '@clerk/nextjs';
import AuthShell from '@/components/public/auth/AuthShell';
import { authAppearance } from '@/components/public/auth/appearance';

export const metadata: Metadata = {
  title: 'Connexion',
  description: "Connectez-vous à votre espace Kordia pour gérer vos réservations, contrats de location et acomptes.",
};

const appearance = {
  ...authAppearance,
  elements: { ...authAppearance.elements, footer: { '& a[href*="sign-up"]': { display: 'none' } } },
};

export default function SignInPage() {
  return (
    <AuthShell mode="sign-in">
      <SignIn appearance={appearance} />
    </AuthShell>
  );
}
