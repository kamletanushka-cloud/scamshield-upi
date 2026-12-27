"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { analyze } from "../../lib/rules";
import {
  deleteComplaint, loadComplaints, makeReference, saveComplaint,
  takeComplaintDraft, type Complaint,
} from "../../lib/store";

const CATEGORIES = [
  "Collect-request / refund trick", "Digital arrest / authority impersonation",
  "Job or work-from-home scam", "Investment / trading scam", "KYC / bank impersonation",
  "Courier / customs fee", "Loan fee trap", "Marketplace (OLX etc.) fraud",
  "Family emergency impersonation", "Prize / lottery bait", "Other UPI fraud",
];

const VERDICT_STYLE: Record<string, string> = {
  "High risk": "text-[#a31621]", Caution: "text-[#9a6206]", "No red flags": "text-[#14532d]", "Looks safer": "text-[#14532d]",
};

export default function ReportPage() {
  const [form, setForm] = useState({
    category: CATEGORIES[0], description: "", upiId: "", phone: "",
    amount: "", incidentDate: "", channel: "Phone call", moneyLost: "No money lost",
  });
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [registered, setRegistered] = useState<Complaint | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setComplaints(loadComplaints());
    const draft = takeComplaintDraft();
    if (draft) {
      const parsed = analyze(draft).parsed;
      setForm((f) => ({
        ...f, description: draft,
        upiId: parsed.upiId ?? "", phone: parsed.phone ?? "",
        amount: parsed.amount !== null ? String(parsed.amount) : "",
      }));
    }
  }, []);

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function register() {
    if (form.description.trim().length < 10) {
      setError("Please describe what happened in a sentence or two — that is what gets registered.");
      return;
    }
    setError("");
    const combined = [form.description, form.upiId, form.amount ? "₹" + form.amount : ""].join(" ");
    const result = analyze(combined);
    const complaint: Complaint = {
      id: String(Date.now()),
      reference: makeReference(),
      category: form.category,
      description: form.description.trim(),
      upiId: form.upiId.trim(),
      phone: form.phone.trim(),
      amount: form.amount.trim(),
      incidentDate: form.incidentDate,
      channel: form.channel,
      moneyLost: form.moneyLost,
      score: result.score,
      verdict: result.verdict,
      flags: result.findings.filter((f) => f.points > 0).map((f) => f.title),
      status: "Registered",
      at: new Date().toLocaleString("en-IN"),
    };
    setComplaints(saveComplaint(complaint));
    setRegistered(complaint);
    setForm({ category: CATEGORIES[0], description: "", upiId: "", phone: "", amount: "", incidentDate: "", channel: "Phone call", moneyLost: "No money lost" });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label">Complaint register</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">Register a complaint</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[#3c414b]">
        Record exactly what happened while it is fresh. You get a reference number and the complaint stays in{" "}
        <Link href="/history" className="font-semibold underline underline-offset-2">My records</Link> on this device.
        This register is your personal record — for official action, also call <strong>1930</strong> and report at{" "}
        <a className="font-semibold underline underline-offset-2" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in</a>.
      </p>

      {registered && (
        <div className="mt-8 rounded-lg border-2 border-[#14532d] bg-[#14532d]/5 p-6">
          <p className="label text-[#14532d]">Complaint registered</p>
          <p className="font-display mt-2 text-3xl font-black">Reference {registered.reference}</p>
          <p className="mt-2 leading-7">
            {registered.category} · Risk {registered.score}/100 ({registered.verdict})
            {registered.flags.length > 0 && <> · Flags: {registered.flags.join(", ")}</>}
          </p>
          <p className="mt-1 text-sm text-[#3c414b]">Saved to My records on this device at {registered.at}. Screenshot this reference for your bank/police complaint.</p>
        </div>
      )}

      <section className="panel mt-8 rounded-lg p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="category">Type of fraud</label>
            <select id="category" className="field mt-2" value={form.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="channel">How were you contacted?</label>
            <select id="channel" className="field mt-2" value={form.channel} onChange={(e) => set("channel", e.target.value)}>
              {["Phone call", "SMS", "WhatsApp", "Telegram", "Instagram / social media", "Email", "In person / QR code", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">What happened? *</label>
            <textarea
              id="description"
              className="field mt-2 min-h-36 resize-y leading-7"
              placeholder="Write it in your own words: who contacted you, what they claimed, what they asked you to do, and what you did."
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="upiId">Scammer UPI ID (if known)</label>
            <input id="upiId" className="field mt-2" placeholder="name@okaxis" value={form.upiId} onChange={(e) => set("upiId", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="phone">Scammer phone number (if known)</label>
            <input id="phone" className="field mt-2" placeholder="98XXXXXXXX" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="amount">Amount involved (₹)</label>
            <input id="amount" className="field mt-2" inputMode="numeric" placeholder="50000" value={form.amount} onChange={(e) => set("amount", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="incidentDate">Date of incident</label>
            <input id="incidentDate" type="date" className="field mt-2" value={form.incidentDate} onChange={(e) => set("incidentDate", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="moneyLost">Did you lose money?</label>
            <select id="moneyLost" className="field mt-2" value={form.moneyLost} onChange={(e) => set("moneyLost", e.target.value)}>
              {["No money lost", "Yes — payment made", "Yes — money debited without my approval", "Not sure yet"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        {error && <p className="mt-4 font-medium text-[#a31621]">{error}</p>}
        <button onClick={register} className="btn-primary mt-6">Register complaint</button>
        <p className="mt-3 text-sm text-[#5c6068]">Stored only in this browser. Nothing is uploaded or shared.</p>
      </section>

      {complaints.length > 0 && (
        <section className="panel mt-6 rounded-lg p-6 sm:p-8">
          <h2 className="font-display text-2xl font-black">Registered complaints ({complaints.length})</h2>
          <ul className="mt-4 space-y-4">
            {complaints.map((c) => (
              <li key={c.id} className="rounded-md border border-[#14181f]/15 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono2 font-semibold">{c.reference}</p>
                  <span className="rounded bg-[#14532d] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-white">{c.status}</span>
                </div>
                <p className="mt-2 font-semibold">{c.category}</p>
                <p className="mt-1 text-sm leading-6 text-[#3c414b]">{c.description}</p>
                <p className="font-mono2 mt-2 text-xs text-[#5c6068]">
                  {c.channel}{c.upiId && " · " + c.upiId}{c.phone && " · " + c.phone}{c.amount && " · ₹" + Number(c.amount).toLocaleString("en-IN")} · {c.moneyLost} · {c.at}
                </p>
                <p className="mt-1 text-sm">Risk <strong className={VERDICT_STYLE[c.verdict]}>{c.score}/100 · {c.verdict}</strong>{c.flags.length > 0 && <span className="text-[#3c414b]"> — {c.flags.join(", ")}</span>}</p>
                <button onClick={() => setComplaints(deleteComplaint(c.id))} className="font-mono2 mt-3 text-xs font-semibold uppercase tracking-widest text-[#a31621]">Delete record</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
