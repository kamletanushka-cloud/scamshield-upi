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
    expect(r.findings.some((f) => f.id === "impersonation")).toBe(true);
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
    expect(r.verdict).toBe("Looks safer");
    expect(r.score).toBeLessThan(25);
  });

  it("caps the score at 100", () => {
    const r = analyze("URGENT enter your PIN to receive money, share OTP, pay ₹1 to refund-support@okaxis http://evil.example");
    expect(r.score).toBeLessThanOrEqual(100);
  });
});
