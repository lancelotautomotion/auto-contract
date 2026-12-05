import { jakarta } from "@/lib/fonts";
import '@/styles/book.css';

const font = jakarta;

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${font.className} book-page`}>
      {children}
    </div>
  );
}
