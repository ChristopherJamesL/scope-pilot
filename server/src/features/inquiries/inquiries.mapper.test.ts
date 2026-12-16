import { describe, it, expect } from "vitest";
import { toPublicSummary } from "./inquiries.mapper.js";
import { makeInquiry, validAnalysis } from "./inquiries.fixtures.js";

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
