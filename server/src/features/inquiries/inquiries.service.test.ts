import { describe, expect, it, vi } from "vitest";
import { inquirySubmission } from "./inquiries.service.js";
import { createInquiry, saveAnalysis } from "./inquiries.repository.js";
import { analyzeInquiry } from "../analysis/index.js";
import { makeInquiry, validAnalysis } from "./inquiries.fixtures.js";
import type { CreateInquiryInput } from "@scopepilot/shared";

vi.mock("./inquiries.repository.js", () => ({
  createInquiry: vi.fn(),
  saveAnalysis: vi.fn(),
}));

vi.mock("../analysis/index.js", () => ({
  analyzeInquiry: vi.fn(),
}));

const input: CreateInquiryInput = {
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

describe("inquirySubmission", () => {
  it("saves the analysis and returns the analyzed inquiry when analysis succeeds", async () => {
    const created = makeInquiry({ status: "NEW" });
    const saved = makeInquiry({
      status: "ANALYZED",
      analysis: validAnalysis,
      analysisSource: "MOCK",
    });

    vi.mocked(createInquiry).mockResolvedValue(created);
    vi.mocked(analyzeInquiry).mockResolvedValue({
      analysis: validAnalysis,
      source: "MOCK",
    });
    vi.mocked(saveAnalysis).mockResolvedValue(saved);

    const result = await inquirySubmission(input);

    expect(createInquiry).toHaveBeenCalledWith(input);
    expect(saveAnalysis).toHaveBeenCalledWith(
      created.id,
      validAnalysis,
      "MOCK",
    );
    expect(result).toBe(saved);
  });

  it("returns the saved inquiry without analysis when the analysis fails", async () => {
    const created = makeInquiry({ status: "NEW" });

    vi.mocked(createInquiry).mockResolvedValue(created);
    vi.mocked(analyzeInquiry).mockRejectedValue(new Error("AI provider down"));

    const result = await inquirySubmission(input);

    expect(result).toBe(created);
    expect(saveAnalysis).not.toHaveBeenCalled();
  });

  it("analysis succeeds but saving it to the database doesn't", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const created = makeInquiry({ status: "NEW" });

    vi.mocked(createInquiry).mockResolvedValue(created);
    vi.mocked(analyzeInquiry).mockResolvedValue({
      analysis: validAnalysis,
      source: "MOCK",
    });
    vi.mocked(saveAnalysis).mockRejectedValue(new Error("Database down"));

    const result = await inquirySubmission(input);

    expect(result).toBe(created);
    expect(saveAnalysis).toHaveBeenCalledWith(
      created.id,
      validAnalysis,
      "MOCK",
    );
    expect(console.error).toHaveBeenCalledWith(
      `Inquiry submission success, failure on inquiry analysis with inquiry id: ${created.id}`,
      expect.any(Error),
    );
  });

  it("saving the inquiry itself fails", async () => {
    vi.mocked(createInquiry).mockRejectedValue(new Error("Database down"));

    await expect(inquirySubmission(input)).rejects.toThrow("Database down");
    expect(saveAnalysis).not.toHaveBeenCalled();
  });
});
