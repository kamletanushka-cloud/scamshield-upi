# 🛡️ ScamShield UPI

![CI](https://github.com/kamletanushka-cloud/scamshield-upi/actions/workflows/ci.yml/badge.svg)

### Check before you pay.

ScamShield UPI is an explainable risk checker for UPI payment requests.
Paste a UPI ID, a suspicious payment-request message, or a `upi://pay` QR
payload, and it returns a **Risk Score out of 100** with every red flag
listed — evidence, why it matters, and what to do next. It flags risk
patterns; it never claims to prove fraud.

## 📸 Screenshots

### Checker — digital-arrest description assessed as High risk
![ScamShield checker](screenshots/s1-checker.png)

### Register a complaint
![Register complaint](screenshots/s2-register-complaint.png)

### Red-flag library
![Red-flag library](screenshots/s3-red-flag-library.png)

### My records — saved checks and complaints
![My records](screenshots/s4-my-records.png)

### How scoring works
![How scoring works](screenshots/s5-how-scoring-works.png)

## ✨ What it catches

- **Collect-request tricks** — "enter your PIN to receive money" (PIN is only for paying)
- **Brand impersonation** — `refund-support@`, `kyc-verify@` style IDs
- **Urgency / threat language** — "account blocked within 2 hours"
- **Tiny verification amounts** — ₹1 tests before the big request
- **Just-under-limit amounts** — ₹49,999 parked below alert thresholds
- **External payment links** and requests to share OTP/PIN/CVV
- **QR payload decoding** — see the real payee, name and amount inside a `upi://pay` code before scanning

## 🗂️ Five pages, one job

- **Check** — describe what happened in your own words, or paste a UPI ID,
  message or QR payload; assessment updates as you type
- **Register complaint** — record the incident with category, channel,
  scammer ID/phone, amount and date; get a reference number (e.g. SS-2026-XXXXX)
- **Red-flag library** — every scam pattern explained, searchable
- **My records** — persistent search history and registered complaints,
  remembered on-device, with JSON export
- **How scoring works** — methodology, thresholds and honest limitations

The engine recognises manually described real-life fraud: digital-arrest
calls, job registration fees, investment doubling, courier/customs traps,
remote-access (AnyDesk) requests, family-emergency impersonation, loan fees,
marketplace QR advances, gift-card demands and more. Nothing typed leaves
the browser.

## 🧪 Tested like a pro

The rule engine (`lib/rules.ts`) is covered by **Vitest unit tests**
(`lib/rules.test.ts`) — parsing, each scam pattern, score capping, and a
normal café payment staying low-risk, and 10 manually-typed
real-life complaint scenarios. **GitHub Actions CI** runs tests and
a production build on every push.

```bash
npm test
```

## 🛠️ Tech Stack

Next.js · TypeScript · Tailwind CSS · Vitest · GitHub Actions

## 🚀 Run Locally

```bash
git clone https://github.com/kamletanushka-cloud/scamshield-upi.git
cd scamshield-upi
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000 — no API keys, no environment variables.

## 🌱 Future Improvements

- Screenshot OCR for payment-request images
- Hindi language toggle for wider reach
- Community-reported ID lookup with careful moderation
- Browser extension that warns on payment pages

---

Built by **Tanushka Kamle** — MCA student, aspiring AI engineer,
content creator & video editor.
