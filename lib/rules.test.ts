import { describe, expect, it } from "vitest";
import { analyze, parseInput } from "./rules";

describe("parseInput", () => {
  it("extracts a UPI ID and amount from plain text", () => {
    const p = parseInput("pay tanushka@okaxis ₹250 please");
    expect(p.upiId).toBe("tanushka@okaxis");
    expect(p.amount).toBe(250);
    expect(p.isQrPayload).toBe(false);
  });

  it("decodes a upi://pay QR payload", () => {
    const p = parseInput("upi://pay?pa=shop@okhdfcbank&pn=Cafe&am=499&tn=Coffee");
    expect(p.isQrPayload).toBe(true);
    expect(p.upiId).toBe("shop@okhdfcbank");
    expect(p.payeeName).toBe("Cafe");
    expect(p.amount).toBe(499);
  });
});

describe("analyze", () => {
  it("flags the collect-request refund trick as high risk", () => {
    const r = analyze("Accept the request and enter your PIN to receive money. refund-support@okaxis");
    expect(r.verdict).toBe("High risk");
    expect(r.findings.some((f) => f.id === "collect-trick")).toBe(true);
    expect(r.findings.some((f) => f.id === "impersonation-id")).toBe(true);
  });

  it("flags urgency plus tiny verification amount", () => {
    const r = analyze("URGENT account will be blocked within 2 hours, pay ₹1 verification to kyc-verify@paytm");
    expect(r.score).toBeGreaterThanOrEqual(55);
    expect(r.findings.some((f) => f.id === "urgency")).toBe(true);
    expect(r.findings.some((f) => f.id === "tiny-amount")).toBe(true);
  });

  it("flags just-under-limit QR amounts", () => {
    const r = analyze("upi://pay?pa=prize-claim@okhdfcbank&pn=Lottery&am=49999");
    expect(r.findings.some((f) => f.id === "just-under-limit")).toBe(true);
  });

  it("flags requests to share OTP", () => {
    const r = analyze("Please share the OTP sent to your phone to verify your account");
    expect(r.findings.some((f) => f.id === "secret-ask")).toBe(true);
  });

  it("keeps a normal café payment low risk", () => {
    const r = analyze("tanushka@okaxis ₹250 for coffee");
    expect(r.verdict).toBe("No red flags");
    expect(r.score).toBeLessThan(25);
  });

  it("caps the score at 100", () => {
    const r = analyze("URGENT enter your PIN to receive money, share OTP, pay ₹1 to refund-support@okaxis http://evil.example");
    expect(r.score).toBeLessThanOrEqual(100);
  });
});

describe("manually typed real-life complaints", () => {
  const cases: Array<[string, string]> = [
    ["someone called saying they are from cyber cell and I am under digital arrest, told me not to tell anyone and transfer 50000 rupees", "authority-impersonation"],
    ["I got a work from home job offer, they asked registration fee of 999 rupees before joining", "advance-fee"],
    ["a telegram group promised double your money in crypto with guaranteed profit", "investment-scam"],
    ["courier company said my parcel is held, pay customs fee of 450 rupees to release it", "courier-customs"],
    ["bank support asked me to install AnyDesk and share my screen to fix my account", "remote-access"],
    ["my son messaged from a new number saying he lost his phone in hospital and needs urgent money", "family-emergency"],
    ["loan approved instantly but they want processing fee before disbursal", "loan-scam"],
    ["army officer on OLX asked me to scan QR code to receive advance token amount", "marketplace-advance"],
    ["electricity department message said power will be disconnected tonight, pay immediately on this link https://bit.ly/paybill", "urgency"],
    ["they told me to buy gift cards and send the codes to clear my dues", "gift-card-crypto"],
  ];
  for (const [text, id] of cases) {
    it("registers: " + id, () => {
      const r = analyze(text);
      expect(r.findings.some((f) => f.id === id)).toBe(true);
      expect(r.score).toBeGreaterThanOrEqual(25);
    });
  }

  it("scores a digital-arrest description as high risk", () => {
    const r = analyze("a man called saying he is from cyber cell, my parcel was seized, he told me not to tell anyone and transfer 50000 rupees");
    expect(r.verdict).toBe("High risk");
    expect(r.findings.some((f) => f.id === "secrecy")).toBe(true);
  });

  it("flags an absurd amount for a small purchase", () => {
    const r = analyze("tanushka@okaxis ₹25,000 for coffee");
    expect(r.verdict).toBe("Caution");
    expect(r.findings.some((f) => f.id === "amount-mismatch")).toBe(true);
    expect(r.findings.some((f) => f.id === "large-payment")).toBe(true);
  });

  it("parses amounts written as plain rupees", () => {
    expect(parseInput("they asked me to transfer 50000 rupees").amount).toBe(50000);
    expect(parseInput("pay 2 lakh for the plot token").amount).toBe(200000);
  });

  it("always returns an assessment, even with no pattern match", () => {
    const r = analyze("my neighbour asked me to pay for vegetables");
    expect(r.findings.length).toBeGreaterThan(0);
    expect(r.verdict).toBe("No red flags");
  });
});
