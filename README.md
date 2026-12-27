# 🛡️ ScamShield UPI

![CI](https://github.com/kamletanushka-cloud/scamshield-upi/actions/workflows/ci.yml/badge.svg)

### Check before you pay.

**Live demo:** https://scamshield-upi-hazel.vercel.app

ScamShield UPI is an explainable risk checker for UPI payment requests. Paste a UPI ID, a suspicious payment-request message, or a `upi://pay` QR payload, and it returns a **Risk Score out of 100** with every red flag listed — evidence, why it matters, and what to do next. It flags risk patterns; it never claims to prove fraud.

## ✨ What it catches

- **Collect-request tricks** — "enter your PIN to receive money" (PIN is only for paying)
- **Brand impersonation** — `refund-support@`, `kyc-verify@` style IDs
- **Urgency / threat language** — "account blocked within 2 hours"
- **Tiny verification amounts** — ₹1 tests before the big request
- **Just-under-limit amounts** — ₹49,999 parked below alert thresholds
- **External payment links** and requests to share OTP/PIN/CVV
- **QR payload decoding** — see the real payee, name and amount inside a `upi://pay` code before scanning

Plus sample scam scenarios, a before-you-pay checklist, and a visible checked-requests history. Nothing pasted leaves the browser.

## 🧪 Tested like a pro

The rule engine (`lib/rules.ts`) is covered by **Vitest unit tests** (`lib/rules.test.ts`) — parsing, each scam pattern, score capping, and a normal café payment staying low-risk. **GitHub Actions CI** runs tests and a production build on every push.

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

Built by **Tanushka Kamle** — MCA student, aspiring AI engineer, content creator & video editor.
