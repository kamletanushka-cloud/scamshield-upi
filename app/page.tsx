"use client";

import { useEffect, useMemo, useState } from "react";
import { analyze, SAMPLES, type CheckResult } from "../lib/rules";

type SavedCheck = { id: string; text: string; score: number; verdict: string; at: string };

const VERDICT_STYLE: Record<string, string> = {
  "High risk": "text-[#b3122f]",
  Caution: "text-[#b96a00]",
  "Looks safer": "text-[#0d4d33]",
};

export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [saved, setSaved] = useState<SavedCheck[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("scamshield-history");
      if (raw) setSaved(JSON.parse(raw));
    } catch {}
  }, []);

  const live = useMemo(() => (input.trim() ? analyze(input) : null), [input]);

  function runCheck(text: string) {
    const r = analyze(text);
    setResult(r);
    const entry: SavedCheck = {
      id: String(Date.now()),
      text: text.slice(0, 140),
      score: r.score,
      verdict: r.verdict,
      at: new Date().toLocaleString("en-IN"),
    };
    const next = [entry, ...saved].slice(0, 12);
    setSaved(next);
    try { localStorage.setItem("scamshield-history", JSON.stringify(next)); } catch {}
  }

  const shown = result ?? live;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono2 text-xs font-semibold uppercase tracking-[0.3em] text-[#0d4d33]">UPI safety desk · Est. 2026</p>
          <h1 className="font-display mt-2 text-5xl font-black leading-none sm:text-7xl">ScamShield <span className="text-[#0d4d33]">UPI</span></h1>
          <p className="mt-3 max-w-xl text-lg text-[#4c4436]">Check before you pay. Paste a UPI ID, a payment-request message, or a QR payload — get a risk score with every red flag explained.</p>
        </div>
        <div className="rounded-2xl bg-[#083626] px-5 py-4 text-[#f7f1e3]">
          <p className="font-mono2 text-[11px] uppercase tracking-[0.25em] text-[#f2a81d]">Golden rule</p>
          <p className="font-display mt-1 text-xl font-bold">PIN is only for paying.<br />Never for receiving.</p>
        </div>
      </header>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="receipt rounded-t-3xl p-6 sm:p-8">
          <p className="font-mono2 text-xs font-semibold uppercase tracking-[0.25em] text-[#b3122f]">01 · Paste the request</p>
          <textarea
            className="field mt-4 min-h-40 resize-y font-mono2 text-sm"
            placeholder={"e.g. Pay refund-support@okaxis ₹2,499 — enter PIN to receive your refund\nor upi://pay?pa=...&am=..."}
            value={input}
            onChange={(e) => { setInput(e.target.value); setResult(null); }}
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={() => runCheck(input)} disabled={!input.trim()} className="rounded-full bg-[#0d4d33] px-7 py-3 font-semibold text-white transition hover:bg-[#083626] disabled:opacity-40">Check this request</button>
            <button onClick={() => { setInput(""); setResult(null); }} className="rounded-full border border-[#14231b]/30 px-6 py-3 font-semibold">Clear</button>
          </div>
          <p className="font-mono2 mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-[#6b6252]">Try a sample scam</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button key={s.label} onClick={() => { setInput(s.text); runCheck(s.text); }} className="rounded-full border border-[#0d4d33]/40 bg-[#0d4d33]/5 px-4 py-2 text-sm font-medium hover:bg-[#0d4d33]/10">{s.label}</button>
            ))}
          </div>
          <div className="mt-8 border-t border-dashed border-[#14231b]/25 pt-5 text-sm leading-6 text-[#4c4436]">
            <p className="font-semibold text-[#14231b]">Before you pay, always:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Read the payee name your app shows — out loud.</li>
              <li>Decline every collect request you did not expect.</li>
              <li>Never share OTP, PIN, CVV or password. With anyone. Ever.</li>
              <li>Verify support/refund claims inside the official app only.</li>
            </ul>
          </div>
        </div>

        <div>
          <div className="receipt rounded-t-3xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono2 text-xs font-semibold uppercase tracking-[0.25em] text-[#b3122f]">02 · Risk receipt</p>
                <p className="font-display mt-2 text-6xl font-black">{shown ? shown.score : "—"}<span className="text-2xl text-[#6b6252]">/100</span></p>
              </div>
              {shown && <span className={"stamp mt-3 " + VERDICT_STYLE[shown.verdict]}>{shown.verdict}</span>}
            </div>
            {shown ? (
              <>
                <div className="font-mono2 mt-5 space-y-1 border-y border-dashed border-[#14231b]/25 py-4 text-sm">
                  <p>Payee ID: <strong>{shown.parsed.upiId ?? "not found"}</strong></p>
                  {shown.parsed.payeeName && <p>Payee name: <strong>{shown.parsed.payeeName}</strong></p>}
                  <p>Amount: <strong>{shown.parsed.amount !== null ? "₹" + shown.parsed.amount.toLocaleString("en-IN") : "not stated"}</strong></p>
                  <p>Source: <strong>{shown.parsed.isQrPayload ? "QR payload (decoded)" : "Pasted text"}</strong></p>
                </div>
                {shown.findings.length === 0 ? (
                  <p className="mt-5 leading-7 text-[#0d4d33]">No red flags found by the rule engine. Still read the payee name in your app before entering PIN — a clean score is not a guarantee.</p>
                ) : (
                  <ul className="mt-5 space-y-4">
                    {shown.findings.map((f) => (
                      <li key={f.id} className="rounded-2xl border border-[#14231b]/12 bg-white/70 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-display text-lg font-bold">{f.title}</p>
                          <span className={"font-mono2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest " + (f.severity === "high" ? "bg-[#b3122f] text-white" : f.severity === "medium" ? "bg-[#f2a81d] text-[#14231b]" : "bg-[#0d4d33]/15 text-[#0d4d33]")}>{f.severity} · +{f.points}</span>
                        </div>
                        <p className="font-mono2 mt-2 text-xs text-[#6b6252]">Evidence: {f.evidence}</p>
                        <p className="mt-2 text-sm leading-6">{f.why}</p>
                        <p className="mt-2 text-sm font-semibold text-[#0d4d33]">Do this: {f.action}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="mt-5 leading-7 text-[#4c4436]">Your receipt appears here — score, verdict stamp, decoded payee, and each red flag with evidence and what to do next. Nothing you paste leaves your browser.</p>
            )}
          </div>
          <div className="receipt-edge" />
        </div>
      </section>

      {saved.length > 0 && (
        <section className="receipt mt-6 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-black">Checked requests</h2>
            <button onClick={() => { setSaved([]); try { localStorage.removeItem("scamshield-history"); } catch {} }} className="font-mono2 text-xs font-semibold uppercase tracking-widest text-[#b3122f]">Clear history</button>
          </div>
          <ul className="mt-4 divide-y divide-dashed divide-[#14231b]/20">
            {saved.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <p className="font-mono2 max-w-xl truncate text-sm">{s.text}</p>
                <p className="text-sm"><strong className={VERDICT_STYLE[s.verdict]}>{s.verdict} · {s.score}/100</strong> <span className="text-[#6b6252]">· {s.at}</span></p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-10 flex flex-wrap justify-between gap-3 text-sm text-[#6b6252]">
        <p>ScamShield UPI flags risk patterns — it cannot prove a payment is safe or fraudulent.</p>
        <p className="font-mono2 uppercase tracking-widest">Built by Tanushka Kamle</p>
      </footer>
    </main>
  );
}
