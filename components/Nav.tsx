"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Check" },
  { href: "/report", label: "Register complaint" },
  { href: "/red-flags", label: "Red-flag library" },
  { href: "/history", label: "My records" },
  { href: "/how-it-works", label: "How scoring works" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="bg-[#0c1118] text-[#eceae4]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="font-display text-2xl font-black tracking-tight">ScamShield <span className="text-[#e5484d]">UPI</span></span>
          <span className="font-mono2 hidden text-[10px] uppercase tracking-[0.3em] text-[#9aa3b2] sm:inline">Check before you pay</span>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={
                "rounded px-3 py-2 text-sm font-medium transition " +
                (pathname === l.href ? "bg-[#eceae4] text-[#0c1118]" : "text-[#c9ced8] hover:bg-white/10 hover:text-white")
              }
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-2 text-xs text-[#9aa3b2] sm:px-6">
          Lost money to fraud? Call <strong className="text-white">1930</strong> immediately and report at{" "}
          <a className="underline underline-offset-2" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in</a>.
          The first hour matters most.
        </p>
      </div>
    </header>
  );
}
