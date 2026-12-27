"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  clearChecks, deleteCheck, deleteComplaint, loadChecks, loadComplaints,
  type Complaint, type SavedCheck,
} from "../../lib/store";

const VERDICT_STYLE: Record<string, string> = {
  "High risk": "text-[#a31621]", Caution: "text-[#9a6206]", "No red flags": "text-[#14532d]", "Looks safer": "text-[#14532d]",
};

export default function HistoryPage() {
  const [checks, setChecks] = useState<SavedCheck[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    setChecks(loadChecks());
    setComplaints(loadComplaints());
  }, []);

  function exportRecords() {
    const blob = new Blob([JSON.stringify({ checks, complaints }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "scamshield-records.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  const highRisk = checks.filter((c) => c.verdict === "High risk").length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label">On this device</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">My records</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#3c414b]">
        Every check you run and every complaint you register is remembered here, in this browser only.
        Clearing browser data erases them — export a copy if you need one for your bank or the police.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          [String(checks.length), "Checks saved"],
          [String(highRisk), "High-risk checks"],
          [String(complaints.length), "Complaints registered"],
        ].map(([value, label]) => (
          <div key={label} className="panel rounded-lg p-5">
            <p className="font-display text-4xl font-black">{value}</p>
            <p className="label mt-1">{label}</p>
          </div>
        ))}
      </div>

      {(checks.length > 0 || complaints.length > 0) && (
        <button onClick={exportRecords} className="btn-ghost mt-6">Export records (JSON)</button>
      )}

      <section className="panel mt-6 rounded-lg p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-black">Search history</h2>
          {checks.length > 0 && (
            <button onClick={() => { clearChecks(); setChecks([]); }} className="font-mono2 text-xs font-semibold uppercase tracking-widest text-[#a31621]">
              Clear all checks
            </button>
          )}
        </div>
        {checks.length === 0 ? (
          <p className="mt-4 leading-7 text-[#3c414b]">
            No checks saved yet. <Link href="/" className="font-semibold underline underline-offset-2">Run your first check</Link> and it will be remembered here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-dashed divide-[#14181f]/20">
            {checks.map((c) => (
              <li key={c.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="max-w-2xl text-sm leading-6">{c.text}</p>
                  <p className="text-sm"><strong className={VERDICT_STYLE[c.verdict]}>{c.verdict} · {c.score}/100</strong></p>
                </div>
                <p className="font-mono2 mt-1 text-xs text-[#5c6068]">
                  {c.at}{c.flags.length > 0 && " · " + c.flags.join(", ")}
                </p>
                <button onClick={() => setChecks(deleteCheck(c.id))} className="font-mono2 mt-2 text-xs font-semibold uppercase tracking-widest text-[#a31621]">Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel mt-6 rounded-lg p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-black">Registered complaints</h2>
          <Link href="/report" className="font-mono2 text-xs font-semibold uppercase tracking-widest text-[#a31621]">Register new →</Link>
        </div>
        {complaints.length === 0 ? (
          <p className="mt-4 leading-7 text-[#3c414b]">No complaints registered yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {complaints.map((c) => (
              <li key={c.id} className="rounded-md border border-[#14181f]/15 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono2 font-semibold">{c.reference}</p>
                  <span className="rounded bg-[#14532d] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-white">{c.status}</span>
                </div>
                <p className="mt-2 font-semibold">{c.category}</p>
                <p className="mt-1 text-sm leading-6 text-[#3c414b]">{c.description}</p>
                <p className="font-mono2 mt-2 text-xs text-[#5c6068]">{c.channel} · {c.moneyLost} · {c.at}</p>
                <button onClick={() => setComplaints(deleteComplaint(c.id))} className="font-mono2 mt-3 text-xs font-semibold uppercase tracking-widest text-[#a31621]">Delete record</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
