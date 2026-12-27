"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { analyze, PATTERNS, SAMPLES, type CheckResult } from "../lib/rules";
import { loadChecks, saveCheck, setComplaintDraft, type SavedCheck } from "../lib/store";

const VERDICT_STYLE: Record<string, string> = {
  "High risk": "text-[#a31621]",
  Caution: "text-[#9a6206]",
  "No red flags": "text-[#14532d]", "Looks safer": "text-[#14532d]",
};

export default function Home() {
  const [input, setInput] = useState("");
  const [checked, setChecked] = useState<CheckResult | null>(null);
  const [saved, setSaved] = useState<SavedCheck[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => { setSaved(loadChecks()); }, []);

  const live = useMemo(() => (input.trim() ? analyze(input) : null), [input]);
  const shown = checked ?? live;

  function runCheck(text: string) {
    if (!text.trim()) return;
    const result = analyze(text);
    setChecked(result);
    const entry: SavedCheck = {
      id: String(Date.now()),
      text: text.slice(0, 300),
      score: result.score,
      verdict: result.verdict,
      flags: result.findings.filter((f) => f.points > 0).map((f) => f.title),
      at: new Date().toLocaleString("en-IN"),
    };
    setSaved(saveCheck(entry));
    setNotice("Check saved to My records.");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label">UPI fraud risk assessment</p>
      <h1 className="font-display mt-2 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
        Describe what happened. <span className="text-[#a31621]">Before you pay.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-[#3c414b]">
        Type the situation in your own words — a call, a message, a job offer, a QR code — or paste the exact
        UPI ID, payment request or QR payload. ScamShield checks it against {PATTERNS.length} real scam patterns
        and explains every red flag it finds. Nothing you type leaves this browser.
      </p>

      <section className="mt-10 grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="panel rounded-lg p-6 sm:p-8">
          <p className="label">01 · Your description or the message</p>
          <textarea
            className="field mt-4 min-h-44 resize-y leading-7"
            placeholder={"Type it like you'd tell a friend:\n\"A man called saying he's from cyber cell, my parcel was seized, he told me not to tell anyone and transfer 50000 rupees…\"\n\nOr paste: refund-support@okaxis ₹2,499 enter PIN to receive"}
            value={input}
            onChange={(e) => { setInput(e.target.value); setChecked(null); setNotice(""); }}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={() => runCheck(input)} disabled={!input.trim()} className="btn-primary">Assess this request</button>
            <button onClick={() => { setInput(""); setChecked(null); setNotice(""); }} className="btn-ghost">Clear</button>
            {notice && <span className="text-sm font-medium text-[#14532d]">{notice}</span>}
          </div>

          <p className="label mt-8">Try a real scenario</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                onClick={() => { setInput(s.text); runCheck(s.text); }}
                className="rounded-full border border-[#14181f]/30 px-4 py-2 text-sm font-medium hover:bg-[#14181f]/5"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="rule-double mt-8 pt-5 text-sm leading-6 text-[#3c414b]">
            <p className="font-semibold text-[#14181f]">Non-negotiables</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>PIN is only for paying. Never for receiving.</li>
              <li>No bank, police officer or support agent needs your OTP.</li>
              <li>Never install screen-sharing apps on a call.</li>
              <li>Read the payee name your app shows — out loud — before paying.</li>
            </ul>
          </div>
        </div>

        <div className="panel rounded-lg p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label">02 · Risk assessment</p>
              <p className="font-display mt-2 text-6xl font-black">
                {shown ? shown.score : "—"}<span className="text-2xl text-[#5c6068]">/100</span>
              </p>
            </div>
            {shown && <span className={"stamp mt-3 " + VERDICT_STYLE[shown.verdict]}>{shown.verdict}</span>}
          </div>

          {shown ? (
            <>
              <div className="font-mono2 mt-5 space-y-1 border-y border-dashed border-[#14181f]/25 py-4 text-sm">
                <p>Payee ID: <strong>{shown.parsed.upiId ?? "not mentioned"}</strong></p>
                {shown.parsed.payeeName && <p>Payee name: <strong>{shown.parsed.payeeName}</strong></p>}
                <p>Amount: <strong>{shown.parsed.amount !== null ? "₹" + shown.parsed.amount.toLocaleString("en-IN") : "not mentioned"}</strong></p>
                {shown.parsed.phone && <p>Phone mentioned: <strong>{shown.parsed.phone}</strong></p>}
                <p>Source: <strong>{shown.parsed.isQrPayload ? "QR payload (decoded)" : "Your description / pasted text"}</strong></p>
              </div>
              <ul className="mt-5 space-y-4">
                {shown.findings.map((f) => (
                  <li key={f.id} className="rounded-md border border-[#14181f]/15 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-lg font-bold">{f.title}</p>
                      <span className={"font-mono2 rounded px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest " + (f.severity === "high" ? "bg-[#a31621] text-white" : f.severity === "medium" ? "bg-[#f2c14e] text-[#14181f]" : "bg-[#14181f]/10 text-[#14181f]")}>
                        {f.severity}{f.points > 0 ? " · +" + f.points : ""}
                      </span>
                    </div>
                    <p className="font-mono2 mt-2 text-xs text-[#5c6068]">{f.category} · Evidence: {f.evidence}</p>
                    <p className="mt-2 text-sm leading-6">{f.why}</p>
                    <p className="mt-2 text-sm font-semibold text-[#14532d]">Do this: {f.action}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/report"
                  onClick={() => setComplaintDraft(input)}
                  className="btn-primary inline-block"
                >
                  Register a complaint
                </Link>
                <Link href="/red-flags" className="btn-ghost inline-block">Browse red flags</Link>
              </div>
              <p className="mt-3 text-sm text-[#5c6068]">Registering keeps this on record with a reference number, in My records.</p>
            </>
          ) : (
            <p className="mt-5 leading-7 text-[#3c414b]">
              Your assessment appears here as you type — score, verdict, decoded payee, and each red flag with the
              exact evidence and what to do next. Press <strong>Assess this request</strong> to save it to your records.
            </p>
          )}
        </div>
      </section>

      {saved.length > 0 && (
        <section className="panel mt-6 rounded-lg p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-black">Recent checks</h2>
            <Link href="/history" className="font-mono2 text-xs font-semibold uppercase tracking-widest text-[#a31621]">All records →</Link>
          </div>
          <ul className="mt-4 divide-y divide-dashed divide-[#14181f]/20">
            {saved.slice(0, 5).map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <p className="max-w-xl truncate text-sm">{s.text}</p>
                <p className="text-sm">
                  <strong className={VERDICT_STYLE[s.verdict]}>{s.verdict} · {s.score}/100</strong>{" "}
                  <span className="text-[#5c6068]">· {s.at}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
