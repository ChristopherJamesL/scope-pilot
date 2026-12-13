import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { app } from "../../app.js";
import { createInquiry, saveAnalysis } from "./inquiries.repository.js";
import { analyzeInquiry } from "../analysis/index.js";
import {
  validInquiryInput,
  makeInquiry,
  validAnalysis,
} from "./inquiries.fixtures.js";

vi.mock("./inquiries.repository.js", () => ({
  createInquiry: vi.fn(),
  saveAnalysis: vi.fn(),
}));

vi.mock("../analysis/index.js", () => ({
  analyzeInquiry: vi.fn(),
}));

describe("POST /api/inquiries", () => {
  it("returns 400 with validation details when the body is invalid", async () => {
    const res = await request(app).post("/api/inquiries").send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 201 with the customer-safe summary when the inquiry is valid", async () => {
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

    const res = await request(app)
      .post("/api/inquiries")
      .send(validInquiryInput);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(saved.id);
    expect(res.body.data.summary).toBe(validAnalysis.clientSummary);
    expect(res.body.data.analysisSource).toBe("MOCK");
    expect(res.body.data).not.toHaveProperty("openQuestions");
  });

  it("returns 201 with a summary without analysis when the analysis fails", async () => {
    const created = makeInquiry({ status: "NEW" });

    vi.mocked(createInquiry).mockResolvedValue(created);
    vi.mocked(analyzeInquiry).mockRejectedValue(new Error("AI provider down"));

    const res = await request(app)
      .post("/api/inquiries")
      .send(validInquiryInput);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(created.id);
    expect(res.body.data.summary).toBe(null);
    expect(res.body.data.goals).toEqual([]);
    expect(res.body.data.analysisSource).toBe(null);
    expect(saveAnalysis).not.toHaveBeenCalled();
  });

  it("returns 500 when the database fails on inquiry creation", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(createInquiry).mockRejectedValue(new Error("Database down"));

    const res = await request(app)
      .post("/api/inquiries")
      .send(validInquiryInput);

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("INTERNAL_ERROR");
    expect(res.body.error.message).toBe("Something went wrong");
    expect(JSON.stringify(res.body)).not.toContain("Database down");
  });
});
