import { z } from "zod";

export const businessSchema = z.object({
  fullName: z.string().trim().max(100).min(2, "Name is required"),
  email: z.string().trim().max(254).email("Valid email required"),
  phone: z.string().trim().max(20).min(10, "Valid phone required"),
  companyName: z.string().trim().max(500).optional(),
  country: z.string().trim().max(500).optional(),
  productService: z.string().trim().max(500).optional(),
  enquiryType: z.enum(["General", "Product", "Service", "Partnership", "Other"]),
  message: z.string().trim().max(2000).min(5, "Message is required"),
});

export const contactSchema = z.object({
  fullName: z.string().trim().max(100).min(2, "Name is required"),
  email: z.string().trim().max(254).email("Valid email required"),
  phone: z.string().trim().max(20).min(10, "Valid phone required"),
  subject: z.string().trim().max(200).min(1, "Subject required"),
  message: z.string().trim().max(2000).min(5, "Message is required"),
});

export const quoteSchema = z.object({
  fullName: z.string().trim().max(100).min(2, "Name is required"),
  email: z.string().trim().max(254).email("Valid email required"),
  phone: z.string().trim().max(20).min(10, "Valid phone required"),
  companyName: z.string().trim().max(500).optional(),
  country: z.string().trim().max(500).optional(),
  unit: z.string().trim().max(500).optional(),
  originCountry: z.string().trim().max(500).optional(),
  destinationCountry: z.string().trim().max(500).optional(),
  shippingTerms: z.string().trim().max(500).optional(),
  additionalNotes: z.string().trim().max(500).optional(),
  productName: z.string().trim().max(200).min(1, "Product name required"),
  quantity: z.string().refine((v) => Number(v) > 0, "Quantity must be greater than 0"),
  deliveryDate: z.string().refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= new Date().toISOString().slice(0, 10), "Delivery date must be today or later"),
  message: z.string().trim().max(500).optional(),
});

export const schemas = { business: businessSchema, contact: contactSchema, quote: quoteSchema };
