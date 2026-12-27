import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Inter } from "next/font/google";
import Nav from "../components/Nav";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "ScamShield UPI — Check before you pay",
  description: "Describe a suspicious payment request in your own words, or paste a UPI ID, message or QR payload. Get an explainable risk score, register a complaint, and keep your records.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={fraunces.variable + " " + inter.variable + " " + mono.variable}>
        <Nav />
        {children}
        <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 pb-10 pt-4 text-sm text-[#5c6068] sm:px-6">
          <p>ScamShield flags risk patterns. It cannot prove a payment is safe or fraudulent, and it is not a substitute for your bank or the police.</p>
          <p className="font-mono2 uppercase tracking-widest">Built by Tanushka Kamle</p>
        </footer>
      </body>
    </html>
  );
}
