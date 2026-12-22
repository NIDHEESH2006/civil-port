import type { Metadata } from "next";
import { Marcellus, Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
const display = Marcellus({ subsets: ["latin"], weight: "400", variable: "--display" });
const body = Manrope({ subsets: ["latin"], variable: "--body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", variable: "--mono" });
export const metadata: Metadata = { title: "Signature Works | Civil Engineering", description: "Interactive 3D portfolio of landmark structures." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}><body className="font-sans">
    <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'dark'}catch(e){}" }} />
    {children}
  </body></html>;
}
