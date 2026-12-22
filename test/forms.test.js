import { test } from "node:test";
import assert from "node:assert";
import { businessSchema, contactSchema, quoteSchema } from "../src/schemas/forms.js";

test("accepts valid business", () => {
  const r = businessSchema.safeParse({ fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", enquiryType: "Product", message: "hi hello" });
  assert.equal(r.success, true);
});
test("rejects empty fullName", () => {
  const r = businessSchema.safeParse({ fullName: "", email: "a@a.com", phone: "9876543210", enquiryType: "Product", message: "hi" });
  assert.equal(r.success, false);
});
test("rejects bad email", () => {
  const r = businessSchema.safeParse({ fullName: "Pranitha", email: "abc", phone: "9876543210", enquiryType: "Product", message: "hi" });
  assert.equal(r.success, false);
});
test("rejects bad phone", () => {
  const r = contactSchema.safeParse({ fullName: "Pranitha", email: "test@gmail.com", phone: "123", subject: "hi", message: "hi hello" });
  assert.equal(r.success, false);
});
test("rejects quantity 0", () => {
  const r = quoteSchema.safeParse({ fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", productName: "Rice", quantity: "0" });
  assert.equal(r.success, false);
});
test("rejects past delivery date", () => {
  const r = quoteSchema.safeParse({ fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", productName: "Rice", quantity: "10", deliveryDate: "2020-01-01" });
  assert.equal(r.success, false);
});
test("rejects bad dropdown", () => {
  const r = businessSchema.safeParse({ fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", enquiryType: "HACK", message: "hi" });
  assert.equal(r.success, false);
});