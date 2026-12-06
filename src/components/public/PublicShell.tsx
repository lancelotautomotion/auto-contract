import { jakartaWithItalic } from '@/lib/fonts';
import '@/styles/public.css';
import MotionProvider from './MotionProvider';
import PublicNav from './PublicNav';
import PublicFooter from './PublicFooter';
import BackToTop from './BackToTop';

export default function PublicShell({ children, solidNav = false }: { children: React.ReactNode; solidNav?: boolean }) {
  return (
    <div className={`kp ${jakartaWithItalic.className}`}>
      <MotionProvider>
        <PublicNav solid={solidNav} />
        <main id="contenu">{children}</main>
        <PublicFooter />
        <BackToTop />
      </MotionProvider>
    </div>
  );
}
