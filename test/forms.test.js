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
  const err = validate("business", { fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", message: "hi" });
  assert.equal(err, null);
});

test("rejects bad phone", () => {
  const err = validate("contact", { fullName: "Pranitha", email: "test@gmail.com", phone: "abc", subject: "hi", message: "hi" });
  assert.ok(err);
});