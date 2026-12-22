import { z } from "zod";

export const businessSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone required"),
  companyName: z.string().optional(),
  country: z.string().optional(),
  productService: z.string().optional(),
  enquiryType: z.string().min(1, "Enquiry type required"),
  message: z.string().min(5, "Message is required"),
});

export const contactSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone required"),
  subject: z.string().min(1, "Subject required"),
  message: z.string().min(5, "Message is required"),
});

export const quoteSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone required"),
  companyName: z.string().optional(),
  country: z.string().optional(),
  unit: z.string().optional(),
  originCountry: z.string().optional(),
  destinationCountry: z.string().optional(),
  shippingTerms: z.string().optional(),
  additionalNotes: z.string().optional(),
  productName: z.string().min(1, "Product name required"),
  quantity: z.string().min(1, "Quantity required"),
  deliveryDate: z.string().min(1, "Delivery date required"),
  message: z.string().optional(),
});

export const schemas = { business: businessSchema, contact: contactSchema, quote: quoteSchema };