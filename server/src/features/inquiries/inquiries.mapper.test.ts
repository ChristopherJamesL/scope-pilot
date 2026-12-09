import { describe, it, expect } from "vitest";
import { toPublicSummary } from "./inquiries.mapper.js";
import type { Inquiry } from "../../generated/prisma/client.js";

function makeInquiry(overrides: Partial<Inquiry> = {}): Inquiry {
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

const validAnalysis = {
  clientSummary: "We need a better order tracking system.",
  problemSummary: "Orders are tracked in spreadsheets, which causes errors.",
  goals: ["Automate order tracking", "Reduce errors"],
  proposedFeatures: [
    {
      name: "Order dashboard",
      description: "A single view of all open orders.",
      priority: "must-have" as const,
    },
  ],
  constraints: ["Budget of $5k-$15k"],
  openQuestions: ["Which spreadsheet tool do you use today?"],
  suggestedNextSteps: ["Schedule a discovery call"],
  completeness: "medium" as const,
};

describe("toPublicSummary", () => {
  it("returns a null summary and empty goals when there is no analysis", () => {
    const result = toPublicSummary(makeInquiry({ analysis: null }));

    expect(result.summary).toBeNull();
    expect(result.goals).toEqual([]);
  });

  it("valid analysis gives summary as clientSummary and goals filled in", () => {
    const result = toPublicSummary(makeInquiry({ analysis: validAnalysis }));

    expect(result.summary).toBe(validAnalysis.clientSummary);
    expect(result.goals).toEqual(validAnalysis.goals);
  });

  it.each([
    ["a wrong enum value", { ...validAnalysis, completeness: "unknown" }],
    ["a missing required field", { goals: ["Only goals"] }],
    ["a string instead of an object", "not an object"],
  ])(
    "returns a null summary and empty goals when analysis has %s",
    (_label, analysis) => {
      const result = toPublicSummary(makeInquiry({ analysis }));

      expect(result.summary).toBeNull();
      expect(result.goals).toEqual([]);
    },
  );

  it("exposes only safe customer fields", () => {
    const result = toPublicSummary(makeInquiry({ analysis: validAnalysis }));

    expect(Object.keys(result).sort()).toEqual([
      "analysisSource",
      "answers",
      "goals",
      "id",
      "submittedAt",
      "summary",
    ]);

    const json = JSON.stringify(result);
    expect(json).not.toContain(validAnalysis.problemSummary);
    expect(json).not.toContain(validAnalysis.proposedFeatures[0]!.name);
    expect(json).not.toContain(validAnalysis.constraints[0]);
    expect(json).not.toContain(validAnalysis.openQuestions[0]);
    expect(json).not.toContain(validAnalysis.suggestedNextSteps[0]);
  });

  it("returns a valid ISO string for submittedAt", () => {
    const result = toPublicSummary(makeInquiry({ analysis: validAnalysis }));

    expect(result.submittedAt).toEqual("2026-11-01T10:00:00.000Z");
  });

  it("passes optional answers through as null when they were not provided", () => {
    const result = toPublicSummary(
      makeInquiry({
        companyName: null,
        companySize: null,
        desiredSolution: null,
        existingTools: null,
        websiteUrl: null,
      }),
    );

    expect(result.answers.companyName).toBeNull();
    expect(result.answers.companySize).toBeNull();
    expect(result.answers.desiredSolution).toBeNull();
    expect(result.answers.existingTools).toBeNull();
    expect(result.answers.websiteUrl).toBeNull();
  });

  it("returns MOCK as analysisSource when the inquiry was analyzed by the mock", () => {
    const result = toPublicSummary(makeInquiry({ analysisSource: "MOCK" }));

    expect(result.analysisSource).toBe("MOCK");
  });
});
