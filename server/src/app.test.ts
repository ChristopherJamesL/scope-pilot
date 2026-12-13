import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { app } from "./app.js";

vi.mock("./features/inquiries/inquiries.repository.ts", () => ({
  createInquiry: vi.fn(),
  saveAnalysis: vi.fn(),
}));

vi.mock("./features/analysis/index.js", () => ({
  saveAnalysis: vi.fn(),
}));

describe("App level bahaviour", () => {
  it("returns 400 when the request body is not valid JSON", async () => {
    const res = await request(app)
      .post("/api/inquiries")
      .set("Content-Type", "application/json")
      .send("{invalidJson}");

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("INVALID_JSON");
    expect(res.body.error.message).toBe("Request body is not valid JSON");
  });

  it("returns 404 when the route does not exist", async () => {
    const res = await request(app).post("/api/nonexistent").send({});

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(res.body.error.message).toMatch(/Route not found/);
  });
});
