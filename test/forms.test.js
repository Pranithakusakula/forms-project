import { test } from "node:test";
import assert from "node:assert";
import { validate } from "../src/utils/validate.js";

test("rejects empty fullName", () => {
  const err = validate("business", { fullName: "", email: "a@a.com", phone: "9876543210", message: "hi" });
  assert.ok(err);
});
test("rejects bad email", () => {
  const err = validate("business", { fullName: "Pranitha", email: "abc", phone: "9876543210", message: "hi" });
  assert.ok(err);
});
test("accepts valid business data", () => {
  const err = validate("business", { fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", message: "hi", enquiryType: "Product" });
  assert.equal(err, null);
});
test("rejects bad phone", () => {
  const err = validate("contact", { fullName: "Pranitha", email: "test@gmail.com", phone: "123", subject: "hi", message: "hi" });
  assert.ok(err);
});
test("rejects quantity 0", () => {
  const err = validate("quote", { fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", productName: "Rice", quantity: "0" });
  assert.ok(err);
});
test("rejects past delivery date", () => {
  const err = validate("quote", { fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", productName: "Rice", quantity: "10", deliveryDate: "2020-01-01" });
  assert.ok(err);
});
test("rejects bad dropdown", () => {
  const err = validate("business", { fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", message: "hi", enquiryType: "HACK" });
  assert.ok(err);
});