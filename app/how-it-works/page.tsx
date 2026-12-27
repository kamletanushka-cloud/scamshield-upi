import Link from "next/link";
import { PATTERNS } from "../../lib/rules";

export default function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="label">Methodology</p>
      <h1 className="font-display mt-2 text-4xl font-black sm:text-5xl">How scoring works</h1>

      <section className="panel mt-8 rounded-lg p-6 leading-7 sm:p-8">
        <h2 className="font-display text-2xl font-black">Explainable, not magic</h2>
        <p className="mt-3 text-[#3c414b]">
          ScamShield is a rule engine, not a black box. Your description is checked against {PATTERNS.length} documented
          scam patterns — collect-request tricks, authority impersonation, advance fees, remote-access requests and more —
          plus structural checks on the UPI ID, amount, links and QR payload. Every point in the score is attached to a
          named red flag with the exact evidence that triggered it, so you can judge the reasoning yourself.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["0–24", "No red flags", "No known pattern matched. That is not proof of safety — still verify the payee name and amount."],
            ["25–54", "Caution", "Real red flags present. Slow down and verify independently."],
            ["55–100", "High risk", "Multiple serious patterns. Do not pay. Register and report."],
          ].map(([range, verdict, note]) => (
            <div key={verdict} className="rounded-md border border-[#14181f]/15 bg-white p-4">
              <p className="font-mono2 text-sm font-semibold">{range}</p>
              <p className="font-display mt-1 text-xl font-bold">{verdict}</p>
              <p className="mt-1 text-sm leading-6 text-[#3c414b]">{note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="panel mt-6 rounded-lg p-6 leading-7 sm:p-8">
        <h2 className="font-display text-2xl font-black">What it cannot do</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[#3c414b]">
          <li>It cannot prove a payment is safe. A low score means no known pattern matched — nothing more.</li>
          <li>It cannot verify whether a UPI ID belongs to a real business; only your UPI app's payee-name screen shows that.</li>
          <li>New scripts appear constantly. If something felt wrong, trust that feeling over a low score and register it.</li>
          <li>Complaints registered here are your personal record on this device. Official reporting is 1930 and cybercrime.gov.in.</li>
        </ul>
      </section>

      <section className="panel mt-6 rounded-lg p-6 leading-7 sm:p-8">
        <h2 className="font-display text-2xl font-black">Privacy</h2>
        <p className="mt-3 text-[#3c414b]">
          Analysis runs entirely in your browser. Checks and complaints are stored in this browser's local storage,
          never uploaded. You can delete individual records or clear everything from{" "}
          <Link href="/history" className="font-semibold underline underline-offset-2">My records</Link>.
        </p>
      </section>
    </main>
  );
}
