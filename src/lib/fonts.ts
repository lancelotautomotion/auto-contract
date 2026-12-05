import { Plus_Jakarta_Sans } from "next/font/google";

// One shared instance: each distinct next/font config is a separate Google
// Fonts fetch at build time, and those fetches made Vercel builds flaky.
// Plus Jakarta Sans is variable, so no weight list is needed.
export const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });
export const jakartaWithItalic = Plus_Jakarta_Sans({ subsets: ["latin"], style: ["normal", "italic"], display: "swap" });
