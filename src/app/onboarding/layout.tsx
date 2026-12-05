import { jakarta } from "@/lib/fonts";
import '@/styles/onboarding.css';

const font = jakarta;

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${font.className} ob-page`}>{children}</div>;
}
