"use client";

import { useMemo, useState } from "react";
import { PATTERNS } from "../../lib/rules";

export default function RedFlagsPage() {
  const [query, setQuery] = useState("");
  const categories = useMemo(() => Array.from(new Set(PATTERNS.map((p) => p.category))), []);
  const filtered = PATTERNS.filter((p) =>
    (p.title + " " + p.category + " " + p.why).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label">Reference</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">Red-flag library</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#3c414b]">
        Every pattern ScamShield checks for, grouped by how the fraud works. If you recognise your situation here,
        stop the payment first — then register it.
      </p>
      <input
        className="field mt-6 max-w-xl"
        placeholder="Search: job, OTP, parcel, arrest, refund…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {categories.map((category) => {
        const items = filtered.filter((p) => p.category === category);
        if (!items.length) return null;
        return (
          <section key={category} className="mt-10">
            <h2 className="font-display text-2xl font-black">{category}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {items.map((p) => (
                <article key={p.id} className="panel rounded-lg p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold">{p.title}</h3>
                    <span className={"font-mono2 rounded px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest " + (p.severity === "high" ? "bg-[#a31621] text-white" : p.severity === "medium" ? "bg-[#f2c14e] text-[#14181f]" : "bg-[#14181f]/10 text-[#14181f]")}>
                      {p.severity} · +{p.points}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#3c414b]">{p.why}</p>
                  <p className="mt-2 text-sm font-semibold text-[#14532d]">Do this: {p.action}</p>
                </article>
              ))}
            </div>
          </section>
        );
      })}
      {filtered.length === 0 && <p className="mt-8 text-[#3c414b]">No pattern matches that search. Try “fee”, “call” or “QR”.</p>}
    </main>
  );
}
