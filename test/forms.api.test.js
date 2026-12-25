import { jest, test, expect, beforeEach } from "@jest/globals";
import request from "supertest";

const mockSaveLead = jest.fn();
const mockUpdateStatus = jest.fn();
const mockSaveTriage = jest.fn();
const mockSendEmail = jest.fn();
const mockRateLimit = jest.fn();
const mockTriage = jest.fn();

jest.unstable_mockModule("../src/utils/db.js", () => ({
  saveLeadToDB: mockSaveLead,
  updateLeadStatus: mockUpdateStatus,
  saveLeadTriage: mockSaveTriage,
  getLeads: jest.fn(async () => []),
}));
jest.unstable_mockModule("../src/utils/sendEmail.js", () => ({
  sendEmail: mockSendEmail,
}));
jest.unstable_mockModule("../src/utils/ratelimit.js", () => ({
  checkRateLimit: mockRateLimit,
}));

jest.unstable_mockModule("../src/utils/triage.js", () => ({ triageLead: mockTriage }));

process.env.NODE_ENV = "test";
const { default: app } = await import("../server.js");

const valid = {
  fullName: "Pranitha",
  email: "test@gmail.com",
  phone: "9876543210",
  enquiryType: "Product",
  message: "hi hello there",
};

beforeEach(() => {
  jest.clearAllMocks();
  mockRateLimit.mockResolvedValue(true);
  mockSaveLead.mockResolvedValue(1);
  mockUpdateStatus.mockResolvedValue();
  mockSaveTriage.mockResolvedValue();
  mockSendEmail.mockResolvedValue();
  mockTriage.mockResolvedValue({ category: "general", priority: "medium", spam_likelihood: 0, summary: "test", suggested_reply: "test", source: "fallback", latency_ms: 0, cost_usd: 0 });
});

test("valid submission succeeds", async () => {
  const res = await request(app).post("/api/forms/business").send(valid);
  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(mockSaveLead).toHaveBeenCalled();
  expect(mockSaveTriage).toHaveBeenCalledWith(1, expect.objectContaining({ category: "general", priority: "medium" }));
  expect(mockSendEmail).toHaveBeenCalled();
});

test("missing field rejected", async () => {
  const { email, ...noEmail } = valid;
  const res = await request(app).post("/api/forms/business").send(noEmail);
  expect(res.status).toBe(400);
  expect(mockSendEmail).not.toHaveBeenCalled();
});

test("bad email rejected", async () => {
  const res = await request(app).post("/api/forms/business").send({ ...valid, email: "abc" });
  expect(res.status).toBe(400);
});

test("honeypot silently accepted, nothing saved or emailed", async () => {
  const res = await request(app).post("/api/forms/business").send({ ...valid, website: "http://spam.com" });
  expect(res.status).toBe(200);
  expect(mockSaveLead).not.toHaveBeenCalled();
  expect(mockSaveTriage).not.toHaveBeenCalled();
  expect(mockSendEmail).not.toHaveBeenCalled();
});

test("rate limit returns 429", async () => {
  mockRateLimit.mockResolvedValue(false);
  const res = await request(app).post("/api/forms/business").send(valid);
  expect(res.status).toBe(429);
  expect(mockSendEmail).not.toHaveBeenCalled();
});

test("injection attempt treated as plain data, extra fields stripped", async () => {
  const payload = { ...valid, message: "'; DROP TABLE leads; -- <script>alert(1)</script>", isAdmin: true, status: "emailed" };
  const res = await request(app).post("/api/forms/business").send(payload);
  expect(res.status).toBe(200);
  const savedData = mockSaveLead.mock.calls[0][1];
  expect(savedData.message).toContain("DROP TABLE");
  expect(savedData.isAdmin).toBeUndefined();
  expect(savedData.status).toBeUndefined();
});