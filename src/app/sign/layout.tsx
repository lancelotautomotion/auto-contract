import { jakarta } from "@/lib/fonts";
import '@/styles/sign.css';

const font = jakarta;

export default function SignLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${font.className} sign-page`}>{children}</div>;
}
