import { describe, it, expect } from "vitest";
import { companySizes, createInquirySchema } from "./inquiry.schema.js";
import type { CreateInquiryInput } from "@scopepilot/shared";
import z from "zod";

const validInput: CreateInquiryInput = {
  name: "Jane Doe",
  email: "jane@example.com",
  companyName: "Acme Co",
  companySize: "11-50",
  problem: "We track orders in spreadsheets and it keeps breaking.",
  desiredSolution: "",
  existingTools: "",
  websiteUrl: "",
  budget: "5k-15k",
  timeline: "1-3-months",
};

describe("createInquirySchema", () => {
  it("accepts a valid inquiry", () => {
    const result = createInquirySchema.safeParse(validInput);

    expect(result.success).toBe(true);
  });

  it.each([
    ["name", { name: "" }],
    ["email", { email: "invalid-email" }],
    ["problem", { problem: "Too short" }],
    ["budget", { budget: "" }],
    ["timeline", { timeline: "yesterday" }],
  ])("rejects an invalid %s", (field, override) => {
    const result = createInquirySchema.safeParse({
      ...validInput,
      ...override,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(z.flattenError(result.error).fieldErrors).toHaveProperty(field);
    }
  });

  it("trims surrounding whitespace from text fields", () => {
    const result = createInquirySchema.safeParse({
      ...validInput,
      name: "  Jane Doe  ",
      problem: "  We track orders in spreadsheets and it keeps breaking.  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Jane Doe");
      expect(result.data.problem).toBe(
        "We track orders in spreadsheets and it keeps breaking.",
      );
    }
  });

  it("accepts empty strings for optional fields", () => {
    const result = createInquirySchema.safeParse({
      ...validInput,
      companyName: "",
      companySize: "",
      desiredSolution: "",
      existingTools: "",
      websiteUrl: "",
    });

    expect(result.success).toBe(true);
  });
});
