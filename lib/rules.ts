export type Severity = "high" | "medium" | "low";

export type Finding = {
  id: string;
  title: string;
  severity: Severity;
  points: number;
  evidence: string;
  why: string;
  action: string;
  category: string;
};

export type CheckResult = {
  score: number;
  verdict: "No red flags" | "Caution" | "High risk";
  findings: Finding[];
  parsed: {
    upiId: string | null;
    payeeName: string | null;
    amount: number | null;
    note: string | null;
    isQrPayload: boolean;
    phone: string | null;
    link: string | null;
  };
};

type Pattern = {
  id: string;
  title: string;
  category: string;
  severity: Severity;
  points: number;
  test: RegExp;
  why: string;
  action: string;
};

/**
 * Real-life scam patterns people describe in their own words.
 * Each pattern is deliberately broad: manual descriptions rarely
 * use the exact wording of the original message.
 */
export const PATTERNS: Pattern[] = [
  {
    id: "collect-trick", title: "Collect-request / PIN-to-receive trick", category: "Payment mechanics",
    severity: "high", points: 35,
    test: /(enter|type|put|use).{0,24}(pin|upi pin).{0,32}(receive|get|claim|refund|cashback|money)|scan.{0,24}(receive|get).{0,24}(money|refund|advance|token|payment)|accept.{0,24}(request|collect).{0,32}(receive|refund|money)|approve.{0,24}to receive/i,
    why: "You never enter a UPI PIN, scan a QR, or approve a collect request to receive money. PIN is only for paying — this makes you the payer.",
    action: "Decline the request. Receiving money needs no PIN, no scan, no approval.",
  },
  {
    id: "secret-ask", title: "Asks for OTP, PIN, CVV or password", category: "Credentials",
    severity: "high", points: 32,
    test: /(share|tell|send|give|enter|read out|confirm).{0,32}\b(otp|pin|cvv|password|passcode|verification code)\b|\b(otp|verification code)\b.{0,32}(share|tell|send|give)/i,
    why: "No bank, app, courier or support agent ever needs your OTP, PIN, CVV or password. Asking for one is the scam itself.",
    action: "Share nothing. Hang up, block, and report the sender.",
  },
  {
    id: "remote-access", title: "Remote-access / screen-sharing request", category: "Credentials",
    severity: "high", points: 34,
    test: /anydesk|teamviewer|quicksupport|screen ?shar|share your screen|remote access|install.{0,24}(app|apk).{0,32}(support|bank|verify|refund)|\.apk\b/i,
    why: "Screen-sharing and remote-access apps let a stranger watch you type PINs and OTPs, or operate your phone directly. Banks never ask for this.",
    action: "Never install apps or share your screen on a call. Hang up and call the bank yourself.",
  },
  {
    id: "authority-impersonation", title: "Authority impersonation", category: "Impersonation",
    severity: "high", points: 28,
    test: /\b(police|cbi|ed officer|customs officer|income tax|cyber cell|court|trai|rbi officer|bank manager|branch manager|narcotics|digital arrest|arrest warrant|money laundering|parcel.{0,20}(drugs|illegal|seized))\b/i,
    why: "Police, customs, RBI and courts do not settle cases over UPI or video calls. 'Digital arrest' and parcel-seizure calls are scripted extortion.",
    action: "Hang up. Verify through the official number or nearest police station. Never pay to 'clear' a case.",
  },
  {
    id: "urgency", title: "Urgency or threat pressure", category: "Pressure tactics",
    severity: "medium", points: 18,
    test: /urgent|immediately|right now|within (2|24|few) hours|last chance|act now|account (will be )?(blocked|suspended|closed|deactivated|frozen)|expire[sd]? today|legal action|electricity.{0,24}(disconnect|cut)|power (will be )?(cut|disconnected)|sim.{0,20}(blocked|deactivated)/i,
    why: "Countdowns and threats exist to stop you thinking. Genuine banks and utilities give written notice and official channels — not a payment link with a timer.",
    action: "Stop. Contact the organisation through its official app, bill, or card number — never the sender's number.",
  },
  {
    id: "advance-fee", title: "Advance / processing / registration fee", category: "Advance-fee fraud",
    severity: "high", points: 30,
    test: /(registration|processing|joining|activation|unlock|release|clearance|verification|security deposit|refundable deposit|token amount|advance payment|pay first|pay in advance|booking amount).{0,40}(fee|charge|deposit|amount|pay|₹|rs\.?|rupees)|\bfee\b.{0,32}(job|loan|prize|refund|parcel|delivery|unlock|release)/i,
    why: "Paying a small fee to unlock a job, loan, prize, parcel or refund is the oldest advance-fee script. The bigger payment never arrives; the fee is the product.",
    action: "Do not pay any fee to receive something. Legitimate employers and lenders deduct charges — they do not collect them by UPI first.",
  },
  {
    id: "job-scam", title: "Job / work-from-home scam signals", category: "Advance-fee fraud",
    severity: "high", points: 26,
    test: /work from home.{0,48}(earn|₹|rs\.?|per day|per month)|part[- ]time job.{0,40}(earn|like|review|task)|like (videos|posts).{0,32}(earn|paid|money)|data entry job|typing job.{0,32}(fee|deposit)|job (offer|selected).{0,40}(pay|fee|deposit|registration)|earn ₹?\s?[\d,]+ (per|a) day/i,
    why: "Task-based 'jobs' that pay for likes/reviews, then demand deposits to withdraw earnings, are structured to extract escalating payments.",
    action: "Real employers never charge for a job or for releasing salary. Leave the group and block.",
  },
  {
    id: "investment-scam", title: "Guaranteed-return investment pitch", category: "Investment fraud",
    severity: "high", points: 30,
    test: /double your money|guaranteed (return|profit|income)|100% (profit|return|safe)|invest.{0,32}(double|triple|daily profit|fixed return)|crypto.{0,32}(profit|double|guaranteed)|trading tips.{0,32}(guaranteed|profit)|stock tips.{0,32}guaranteed|profit in \d+ (days|hours)/i,
    why: "No legitimate investment guarantees returns, and none doubles money on a schedule. Early 'profits' shown in fake apps are bait for larger deposits.",
    action: "Do not invest through Telegram/WhatsApp tips or unknown apps. Check SEBI registration before trusting any adviser.",
  },
  {
    id: "prize-lottery", title: "Prize, lottery or gift bait", category: "Advance-fee fraud",
    severity: "high", points: 28,
    test: /you (have )?won|lottery|prize money|lucky draw|selected winner|claim your (prize|gift|reward)|free (iphone|gift|recharge)|kbc|kaun banega/i,
    why: "You cannot win a contest you never entered. Prize messages convert excitement into a 'processing fee' or a collect-request approval.",
    action: "Ignore and block. Genuine prizes never ask the winner to pay first.",
  },
  {
    id: "refund-cashback", title: "Refund / cashback bait", category: "Payment mechanics",
    severity: "medium", points: 22,
    test: /refund (is )?(ready|pending|approved|will be credited)|cashback (credited|ready|claim)|claim your refund|refund.{0,32}(link|scan|approve|pin|collect)/i,
    why: "Refunds return automatically to the original payment method. Any refund that needs a scan, link, PIN or approval is a payment in disguise.",
    action: "Check the original app/order for refund status. Never approve anything to 'receive' a refund.",
  },
  {
    id: "courier-customs", title: "Courier / customs fee trap", category: "Advance-fee fraud",
    severity: "medium", points: 24,
    test: /(parcel|courier|package|shipment|delivery).{0,40}(customs|held|stuck|seized|fee|charge|pay|release)|customs (duty|fee|charge).{0,32}(pay|₹|rs\.?)/i,
    why: "Fake courier messages invent a held parcel and a small customs/delivery fee. The fee page harvests card/UPI details.",
    action: "Track parcels only on the courier's official site using your own tracking ID.",
  },
  {
    id: "loan-scam", title: "Instant-loan fee trap", category: "Advance-fee fraud",
    severity: "high", points: 26,
    test: /instant loan|loan approved.{0,40}(fee|pay|charge)|pre[- ]approved loan.{0,40}(pay|fee)|loan.{0,32}(processing fee|insurance fee|disbursal fee)/i,
    why: "Fake lenders approve everyone instantly, then collect 'processing' or 'insurance' fees. Real lenders deduct charges from the disbursal.",
    action: "Borrow only from RBI-registered lenders/banks. Never pay a fee before disbursal.",
  },
  {
    id: "marketplace-advance", title: "Marketplace advance-payment trap", category: "Marketplace fraud",
    severity: "medium", points: 24,
    test: /(olx|facebook marketplace|buyer|seller|army officer|defence|posted in).{0,64}(advance|token|qr|scan|pay first|booking amount)|scan.{0,24}qr.{0,32}(receive|advance|token)/i,
    why: "Fake buyers/sellers — often posing as army personnel — push QR scans and token advances. Scanning to 'receive' an advance actually pays them.",
    action: "Meet in person, inspect goods, and never scan a QR to receive money.",
  },
  {
    id: "family-emergency", title: "Family / friend emergency impersonation", category: "Impersonation",
    severity: "high", points: 26,
    test: /(mom|dad|mummy|papa|son|daughter|brother|sister|friend).{0,48}(new number|lost my phone|hospital|accident|urgent.{0,20}money|send money)|this is my new number.{0,40}(send|pay|money|urgent)/i,
    why: "'Hi mom, new number' messages impersonate family to extract urgent transfers before anyone verifies by voice.",
    action: "Call the person's known number and hear their voice before sending anything.",
  },
  {
    id: "secrecy", title: "Secrecy instruction", category: "Pressure tactics",
    severity: "medium", points: 16,
    test: /don'?t tell|not to tell|do not tell|told me not to (tell|inform)|keep (this|it) (secret|confidential)|do not (inform|tell) (the )?bank|stay on (the )?call/i,
    why: "Isolation is a control tactic. Legitimate institutions never forbid you from telling your bank or family.",
    action: "Tell someone you trust and your bank immediately. Secrecy protects only the scammer.",
  },
  {
    id: "channel-shift", title: "Pushed to WhatsApp / Telegram", category: "Pressure tactics",
    severity: "low", points: 10,
    test: /(continue|chat|talk|message|contact).{0,24}(whatsapp|telegram)|whatsapp (me|number|par)|telegram (channel|group|me)/i,
    why: "Moving you off official channels removes records, moderation and chargeback evidence.",
    action: "Keep financial conversations inside official apps where they are logged.",
  },
  {
    id: "gift-card-crypto", title: "Gift-card / crypto payment demand", category: "Payment mechanics",
    severity: "high", points: 28,
    test: /gift card|google play card|steam card|pay (in|via|with) (crypto|bitcoin|usdt)|buy (crypto|usdt|bitcoin).{0,32}(send|pay|transfer)/i,
    why: "Gift cards and crypto are untraceable and irreversible — which is exactly why scammers demand them. No authority accepts them as payment.",
    action: "Refuse. Anyone demanding gift cards or crypto is a scammer by definition.",
  },
  {
    id: "kyc-update", title: "KYC / account-update lure", category: "Impersonation",
    severity: "medium", points: 20,
    test: /kyc (update|expired|pending|verification|complete)|update your kyc|pan card.{0,24}(link|update|blocked)|aadhaar.{0,24}(update|link|blocked|verify)/i,
    why: "KYC-expiry messages drive you to fake pages that collect PAN/Aadhaar, card and OTP details together.",
    action: "Update KYC only inside your bank's official app or branch — never from a message link.",
  },
];

const BRAND_WORDS = [
  "paytm", "phonepe", "gpay", "googlepay", "bhim", "npci",
  "sbi", "hdfc", "icici", "axis", "kotak", "rbi", "bank", "support",
  "helpdesk", "customercare", "refund", "kyc", "verify", "official",
];

const KNOWN_HANDLES = [
  "okaxis", "okhdfcbank", "okicici", "oksbi", "paytm", "ybl", "ibl",
  "axl", "upi", "apl", "okbizaxis", "pthdfc", "ptaxis", "ptsbi",
  "waicici", "wahdfcbank", "waaxis", "wasbi", "jio", "freecharge",
  "okhdfc", "okyesbank", "okpnb", "okbob", "okcanara", "okunion",
];

export function parseInput(raw: string) {
  const text = raw.trim();
  const parsed: CheckResult["parsed"] = {
    upiId: null, payeeName: null, amount: null, note: null,
    isQrPayload: false, phone: null, link: null,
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
    } catch { /* malformed payload flagged in analyze */ }
    return parsed;
  }

  const vpa = text.match(/[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}/);
  if (vpa) parsed.upiId = vpa[0];

  const link = text.match(/https?:\/\/[^\s)]+/i);
  if (link) parsed.link = link[0];

  const phone = text.replace(/[\s-]/g, "").match(/(?:\+91)?([6-9]\d{9})\b/);
  if (phone && (!parsed.upiId || !parsed.upiId.startsWith(phone[1]))) parsed.phone = phone[1];

  const clean = text.replace(/,/g, "");
  const lakh = clean.match(/(?:₹|rs\.?|inr)?\s?(\d+(?:\.\d+)?)\s*(lakh|lac)\b/i);
  const amountMatch = clean.match(/(?:₹|rs\.?|inr)\s?(\d+(?:\.\d+)?)/i)
    || clean.match(/\b(\d+(?:\.\d+)?)\s*(?:rupees|rs\.?|\/-)\b/i)
    || clean.match(/\b(?:pay|send|transfer|amount of|asked for|demanding)\s+(?:₹|rs\.?)?\s?(\d+(?:\.\d+)?)\b/i);
  if (lakh) parsed.amount = Number(lakh[1]) * 100000;
  else if (amountMatch) parsed.amount = Number(amountMatch[1]);

  return parsed;
}

export function analyze(raw: string): CheckResult {
  const text = raw.trim();
  const parsed = parseInput(text);
  const findings: Finding[] = [];
  if (!text) return { score: 0, verdict: "No red flags", findings, parsed };

  if (parsed.isQrPayload && !parsed.upiId) {
    findings.push({
      id: "malformed-qr", title: "QR payload has no payee", category: "Payment mechanics",
      severity: "high", points: 30,
      evidence: "upi://pay link without a pa (payee address) parameter",
      why: "A genuine UPI QR always names who receives the money. A payload that hides the payee is not trustworthy.",
      action: "Do not scan or pay. Ask for a fresh QR from the official source.",
    });
  }

  for (const p of PATTERNS) {
    const m = text.match(p.test);
    if (m) {
      findings.push({
        id: p.id, title: p.title, category: p.category, severity: p.severity,
        points: p.points, evidence: '"' + m[0].trim().slice(0, 90) + '"',
        why: p.why, action: p.action,
      });
    }
  }

  if (parsed.upiId) {
    const [local, handle] = parsed.upiId.toLowerCase().split("@");
    const brandHit = BRAND_WORDS.find((b) => local.includes(b));
    if (brandHit && !/^\d{10}$/.test(local)) {
      findings.push({
        id: "impersonation-id", title: "Possible brand impersonation in UPI ID", category: "Impersonation",
        severity: "high", points: 28, evidence: parsed.upiId,
        why: 'The ID contains "' + brandHit + '". Official-sounding support/refund/KYC handles are a favourite scammer disguise — real banks do not collect money through IDs like this.',
        action: "Verify through the official app or website only. Never pay a support/refund ID sent to you.",
      });
    }
    if (handle && !KNOWN_HANDLES.includes(handle)) {
      findings.push({
        id: "unknown-handle", title: "Unrecognised UPI handle", category: "Payment mechanics",
        severity: "low", points: 10, evidence: "@" + handle,
        why: "This handle is not one of the common bank/app handles. Not proof of fraud alone, but it deserves a second look.",
        action: "Confirm the exact ID with the person through a channel you already trust.",
      });
    }
    if (/^\d{10}$/.test(local)) {
      findings.push({
        id: "phone-vpa", title: "Phone-number UPI ID", category: "Payment mechanics",
        severity: "low", points: 5, evidence: parsed.upiId,
        why: "Normal for people, but one digit off sends money to a stranger.",
        action: "Read the payee name on the confirmation screen out loud before entering PIN.",
      });
    }
  }

  if (parsed.amount !== null && !Number.isNaN(parsed.amount)) {
    if (parsed.amount <= 5) {
      findings.push({
        id: "tiny-amount", title: "Tiny verification amount", category: "Payment mechanics",
        severity: "medium", points: 16, evidence: "₹" + parsed.amount,
        why: "₹1–₹5 'verification' payments test whether you will approve requests — the next request is the big one.",
        action: "Never approve small test payments for refunds, jobs or verification.",
      });
    }
    if (parsed.amount >= 45000 && parsed.amount < 50000) {
      findings.push({
        id: "just-under-limit", title: "Just under a round limit", category: "Payment mechanics",
        severity: "medium", points: 14, evidence: "₹" + parsed.amount.toLocaleString("en-IN"),
        why: "Amounts parked just below ₹50,000 slip under common bank alert/limit thresholds.",
        action: "Verify the receiver independently before any large payment.",
      });
    }
    if (parsed.amount >= 10000 && parsed.amount < 45000) {
      findings.push({
        id: "large-payment", title: "Large payment — verify before paying", category: "Payment mechanics",
        severity: "medium", points: parsed.amount >= 25000 ? 20 : 14,
        evidence: "₹" + parsed.amount.toLocaleString("en-IN"),
        why: "UPI payments are instant and effectively irreversible. At this size, a wrong or impersonated payee means a serious loss, even when the message itself looks clean.",
        action: "Confirm the payee name in your app matches who you intend to pay, and verify through a known number if anyone sent you this ID.",
      });
    }
    const smallPurchase = text.match(/\b(coffee|tea|chai|snack|lunch|dinner|breakfast|recharge|movie ticket|bus ticket|auto|rickshaw|vegetables|groceries)\b/i);
    if (smallPurchase && parsed.amount > 2000) {
      findings.push({
        id: "amount-mismatch", title: "Amount does not match the purpose", category: "Payment mechanics",
        severity: "high", points: 25,
        evidence: "₹" + parsed.amount.toLocaleString("en-IN") + " for " + smallPurchase[1].toLowerCase(),
        why: "The stated purpose is a small everyday purchase, but the amount is far beyond it. Extra zeros — typed, edited or inserted by a scammer — are a classic way large payments slip through.",
        action: "Stop and re-check the amount digit by digit. If someone sent this request, ask them on a known number why it is this high.",
      });
    }
    if (parsed.amount >= 100000) {
      findings.push({
        id: "large-amount", title: "Very large amount", category: "Payment mechanics",
        severity: "medium", points: 12, evidence: "₹" + parsed.amount.toLocaleString("en-IN"),
        why: "Large UPI payments are instant and hard to reverse.",
        action: "Double-check the payee name; consider your bank for high-value transfers.",
      });
    }
  }

  if (parsed.link) {
    const shortener = /bit\.ly|tinyurl|t\.co|cutt\.ly|rb\.gy|shorturl/i.test(parsed.link);
    findings.push({
      id: "external-link", title: shortener ? "Shortened payment link" : "External payment link",
      category: "Payment mechanics", severity: shortener ? "high" : "medium",
      points: shortener ? 22 : 15, evidence: parsed.link.slice(0, 80),
      why: "Genuine UPI payments happen inside your UPI app. Message links lead to lookalike pages that harvest details" + (shortener ? ", and shorteners hide the real destination." : "."),
      action: "Do not open payment links from messages. Open your UPI app yourself.",
    });
  }

  if (findings.length === 0) {
    findings.push({
      id: "no-pattern", title: "No known scam pattern matched", category: "Assessment",
      severity: "low", points: 0, evidence: "Checked against " + PATTERNS.length + " scam patterns",
      why: "This does not prove the request is safe — new scripts appear constantly, and context only you know may still make it suspicious.",
      action: "Still verify the payee name in your app. If anything felt off, register a complaint so it is on record.",
    });
  }

  const score = Math.min(100, findings.reduce((s, f) => s + f.points, 0));
  const verdict = score >= 55 ? "High risk" : score >= 25 ? "Caution" : "No red flags";
  findings.sort((a, b) => b.points - a.points);
  return { score, verdict, findings, parsed };
}

export const SAMPLES: { label: string; text: string }[] = [
  { label: "Refund collect trick", text: "Dear customer, your refund of ₹2,499 is ready. Accept the collect request and enter your PIN to receive money in your account. Pay to refund-support@okaxis" },
  { label: "Job registration fee", text: "Congratulations, you are selected for a work from home job, earn 3000 per day. Pay registration fee of 999 rupees to hr-jobs@paytm to activate your account." },
  { label: "Digital arrest call", text: "I am calling from cyber cell, a parcel in your name with illegal items was seized. You are under digital arrest, do not tell anyone, stay on the call and transfer 50000 rupees for verification." },
  { label: "Normal café payment", text: "tanushka@okaxis ₹250 for coffee" },
];
