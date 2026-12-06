import PublicShell from '@/components/public/PublicShell';
import './legal.css';

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PublicShell>
      <div className="legal-main">{children}</div>
    </PublicShell>
  );
}
