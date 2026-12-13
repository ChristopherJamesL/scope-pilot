import type { Inquiry } from "../../generated/prisma/client.js";
import type { Analysis, CreateInquiryInput } from "@scopepilot/shared";

export function makeInquiry(overrides: Partial<Inquiry> = {}): Inquiry {
  return {
    id: "3f2b8c1e-5a47-4d8e-9b6a-1c2d3e4f5a6b",
    name: "Jane Doe",
    email: "jane@example.com",
    companyName: "Acme Co",
    companySize: "11-50",
    problem: "We track orders in spreadsheets and it keeps breaking.",
    desiredSolution: null,
    existingTools: null,
    websiteUrl: null,
    budget: "5k-15k",
    timeline: "1-3-months",
    status: "ANALYZED",
    analysis: null,
    analysisSource: null,
    createdAt: new Date("2026-11-01T10:00:00.000Z"),
    updatedAt: new Date("2026-12-01T10:00:00.000Z"),
    ...overrides,
  };
}

export const validAnalysis: Analysis = {
  clientSummary: "We need a better order tracking system.",
  problemSummary: "Orders are tracked in spreadsheets, which causes errors.",
  goals: ["Automate order tracking", "Reduce errors"],
  proposedFeatures: [
    {
      name: "Order dashboard",
      description: "A single view of all open orders.",
      priority: "must-have",
    },
  ],
  constraints: ["Budget of $5k-$15k"],
  openQuestions: ["Which spreadsheet tool do you use today?"],
  suggestedNextSteps: ["Schedule a discovery call"],
  completeness: "medium",
};

export const validInquiryInput: CreateInquiryInput = {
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
