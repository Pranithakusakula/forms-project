import { businessSchema, contactSchema, quoteSchema } from "../src/schemas/forms.js";

const business = { fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", enquiryType: "Product", message: "hi hello" };
const quote = { fullName: "Pranitha", email: "test@gmail.com", phone: "9876543210", productName: "Rice", quantity: "10", deliveryDate: "2099-01-01" };

test("accepts valid business", () => {
  expect(businessSchema.safeParse(business).success).toBe(true);
});

test("rejects empty fullName", () => {
  expect(businessSchema.safeParse({ ...business, fullName: "" }).success).toBe(false);
});

test("rejects bad email", () => {
  expect(businessSchema.safeParse({ ...business, email: "abc" }).success).toBe(false);
});

test("rejects bad phone", () => {
  const r = contactSchema.safeParse({ fullName: "Pranitha", email: "test@gmail.com", phone: "123", subject: "hi", message: "hi hello" });
  expect(r.success).toBe(false);
});

test("rejects quantity 0", () => {
  expect(quoteSchema.safeParse({ ...quote, quantity: "0" }).success).toBe(false);
});

test("rejects past delivery date", () => {
  expect(quoteSchema.safeParse({ ...quote, deliveryDate: "2020-01-01" }).success).toBe(false);
});

test("rejects bad dropdown", () => {
  expect(businessSchema.safeParse({ ...business, enquiryType: "HACK" }).success).toBe(false);
});