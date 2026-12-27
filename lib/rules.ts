export type Severity = "high" | "medium" | "low";

export type Finding = {
  id: string;
  title: string;
  severity: Severity;
  points: number;
  evidence: string;
  why: string;
  action: string;
};

export type CheckResult = {
  score: number;
  verdict: "Looks safer" | "Caution" | "High risk";
  findings: Finding[];
  parsed: {
    upiId: string | null;
    payeeName: string | null;
    amount: number | null;
    note: string | null;
    isQrPayload: boolean;
  };
};

const BRAND_WORDS = [
  "paytm", "phonepe", "gpay", "googlepay", "bhim", "upi", "npci",
  "sbi", "hdfc", "icici", "axis", "kotak", "rbi", "bank", "support",
  "helpdesk", "customercare", "refund", "kyc", "verify", "official",
];

const URGENCY = [
  "urgent", "immediately", "account blocked", "account will be blocked",
  "within 2 hours", "within 24 hours", "last chance", "act now",
  "suspended", "deactivated", "legal action", "arrest", "expire today",
];

const COLLECT_TRICKS = [
  "enter your pin to receive", "enter pin to receive", "pin to receive money",
  "accept the request to receive", "approve to receive", "scan to receive",
  "enter upi pin to get", "claim your refund", "refund will be credited",
  "cashback credited", "you have won", "lottery", "prize money",
];

const KNOWN_HANDLES = [
  "okaxis", "okhdfcbank", "okicici", "oksbi", "paytm", "ybl", "ibl",
  "axl", "upi", "apl", "okbizaxis", "pthdfc", "ptaxis", "ptsbi",
  "waicici", "wahdfcbank", "waaxis", "wasbi", "jio", "freecharge",
];

export function parseInput(raw: string) {
  const text = raw.trim();
  const parsed = {
    upiId: null as string | null,
    payeeName: null as string | null,
    amount: null as number | null,
    note: null as string | null,
    isQrPayload: false,
  };

  if (/^upi:\/\/pay\?/i.test(text)) {
    parsed.isQrPayload = true;
    try {
      const url = new URL(text);
      parsed.upiId = url.searchParams.get("pa");
      parsed.payeeName = url.searchParams.get("pn");
      const am = url.searchParams.get("am");
      parsed.amount = am ? Number(am) : null;
      parsed.note = url.searchParams.get("tn");
    } catch {
      // malformed payload is itself a finding, handled in analyze()
    }
    return parsed;
  }

  const vpa = text.match(/[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}/);
  if (vpa) parsed.upiId = vpa[0];

  const amountMatch = text.replace(/,/g, "").match(/(?:₹|rs\.?|inr)\s?(\d+(?:\.\d+)?)/i);
  if (amountMatch) parsed.amount = Number(amountMatch[1]);

  return parsed;
}

export function analyze(raw: string): CheckResult {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const parsed = parseInput(text);
  const findings: Finding[] = [];

  const add = (f: Finding) => findings.push(f);

  if (!text) {
    return { score: 0, verdict: "Looks safer", findings, parsed };
  }

  if (parsed.isQrPayload && !parsed.upiId) {
    add({
      id: "malformed-qr", title: "QR payload has no payee", severity: "high", points: 30,
      evidence: "upi://pay link without a pa (payee address) parameter",
      why: "A genuine UPI QR always names who receives the money. A payload that hides the payee is not trustworthy.",
      action: "Do not scan or pay. Ask for a fresh QR from the official source.",
    });
  }

  for (const phrase of COLLECT_TRICKS) {
    if (lower.includes(phrase)) {
      add({
        id: "collect-trick", title: "Collect-request trick", severity: "high", points: 35,
        evidence: '"' + phrase + '"',
        why: "You never enter your UPI PIN to receive money. PIN is only for paying. Anyone asking you to approve a request or enter PIN to get a refund/cashback is making you pay them.",
        action: "Decline the request. Receiving money needs no PIN, no scan, no approval.",
      });
      break;
    }
  }

  for (const phrase of URGENCY) {
    if (lower.includes(phrase)) {
      add({
        id: "urgency", title: "Urgency / threat language", severity: "medium", points: 18,
        evidence: '"' + phrase + '"',
        why: "Scammers rush you so you pay before thinking. Banks do not block accounts over a payment link with a countdown.",
        action: "Stop. Call your bank on the number printed on your card, not any number in this message.",
      });
      break;
    }
  }

  if (parsed.upiId) {
    const [local, handle] = parsed.upiId.toLowerCase().split("@");
    const brandHit = BRAND_WORDS.find((b) => local.includes(b));
    if (brandHit && !/^\d{10}$/.test(local)) {
      add({
        id: "impersonation", title: "Possible brand impersonation", severity: "high", points: 28,
        evidence: parsed.upiId,
        why: 'The ID contains "' + brandHit + '". Official support/refund/KYC handles are a favourite scammer disguise — real banks and apps do not collect money through IDs like this.',
        action: "Verify through the official app or website only. Never pay a support/refund ID sent to you.",
      });
    }
    if (handle && !KNOWN_HANDLES.includes(handle)) {
      add({
        id: "unknown-handle", title: "Unrecognised UPI handle", severity: "low", points: 10,
        evidence: "@" + handle,
        why: "This handle is not one of the common bank/app handles. That alone is not proof of fraud, but it deserves a second look.",
        action: "Confirm the exact ID with the person through a channel you already trust.",
      });
    }
    if (/^\d{10}$/.test(local)) {
      add({
        id: "phone-vpa", title: "Phone-number UPI ID", severity: "low", points: 5,
        evidence: parsed.upiId,
        why: "Phone-number IDs are normal for people, but check the name your app shows before paying — one digit off sends money to a stranger.",
        action: "Read the payee name on the confirmation screen out loud before entering PIN.",
      });
    }
  } else if (!parsed.isQrPayload && text.length > 12) {
    add({
      id: "no-vpa", title: "No UPI ID found", severity: "low", points: 8,
      evidence: "Message contains no recognisable UPI ID",
      why: "Payment requests without a clear payee ID often push you toward links or QR codes you cannot inspect.",
      action: "Ask for the exact UPI ID and verify the payee name in your app before paying.",
    });
  }

  if (parsed.amount !== null && !Number.isNaN(parsed.amount)) {
    if (parsed.amount <= 5) {
      add({
        id: "tiny-amount", title: "Tiny verification amount", severity: "medium", points: 16,
        evidence: "₹" + parsed.amount,
        why: "₹1–₹5 'verification' payments are used to test whether you will approve requests — the next request is the big one.",
        action: "Never approve small test payments for refunds, jobs or account verification.",
      });
    }
    if (parsed.amount >= 45000 && parsed.amount < 50000) {
      add({
        id: "just-under-limit", title: "Just under a round limit", severity: "medium", points: 14,
        evidence: "₹" + parsed.amount.toLocaleString("en-IN"),
        why: "Amounts parked just below ₹50,000 are chosen to slip under common bank alert/limit thresholds.",
        action: "For any large payment, verify the receiver independently before paying.",
      });
    }
    if (parsed.amount >= 100000) {
      add({
        id: "large-amount", title: "Very large amount", severity: "medium", points: 12,
        evidence: "₹" + parsed.amount.toLocaleString("en-IN"),
        why: "Large UPI payments are instant and hard to reverse.",
        action: "Double-check payee name, and consider splitting or using your bank for high-value transfers.",
      });
    }
  }

  if (/https?:\/\//i.test(text) && !/upi:\/\//i.test(text)) {
    add({
      id: "external-link", title: "External payment link", severity: "medium", points: 15,
      evidence: "Message contains a web link",
      why: "Genuine UPI payments happen inside your UPI app. Links lead to lookalike pages that harvest details.",
      action: "Do not open payment links from messages. Open your UPI app yourself.",
    });
  }

  if (/\b(otp|pin|cvv|password)\b/i.test(text) && /\b(share|tell|send|enter|give)\b/i.test(text)) {
    add({
      id: "secret-ask", title: "Asks for a secret", severity: "high", points: 32,
      evidence: "Message mentions sharing/entering OTP, PIN, CVV or password",
      why: "No bank, app or support agent ever needs your OTP, PIN, CVV or password. Asking is the scam.",
      action: "Share nothing. Block and report the sender.",
    });
  }

  const score = Math.min(100, findings.reduce((sum, f) => sum + f.points, 0));
  const verdict = score >= 55 ? "High risk" : score >= 25 ? "Caution" : "Looks safer";
  findings.sort((a, b) => b.points - a.points);
  return { score, verdict, findings, parsed };
}

export const SAMPLES: { label: string; text: string }[] = [
  {
    label: "Refund collect trick",
    text: "Dear customer, your refund of ₹2,499 is ready. Accept the collect request and enter your PIN to receive money in your account. Pay to refund-support@okaxis",
  },
  {
    label: "KYC urgency threat",
    text: "URGENT: Your account will be blocked within 2 hours. Complete KYC immediately by paying ₹1 verification to kyc-verify@paytm or your account will be deactivated.",
  },
  {
    label: "QR payload check",
    text: "upi://pay?pa=prize-claim@okhdfcbank&pn=Lottery%20Office&am=49999&tn=Prize%20processing%20fee",
  },
  {
    label: "Normal café payment",
    text: "tanushka@okaxis ₹250 for coffee",
  },
];
