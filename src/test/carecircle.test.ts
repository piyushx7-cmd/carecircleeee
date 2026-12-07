import { describe, expect, it } from "vitest";
import { canAdvance, nextStatus } from "@/lib/carecircle";
describe("CareCircle request lifecycle", () => {
  it("progresses Pending → Accepted → In Progress → Completed", () => {
    expect(nextStatus("Pending")).toBe("Accepted");
    expect(nextStatus("Accepted")).toBe("In Progress");
    expect(nextStatus("In Progress")).toBe("Completed");
    expect(nextStatus("Completed")).toBeNull();
  });
  it("allows volunteers, not elderly users, to accept requests", () => {
    const r = { status: "Pending", elderly_id: "elderly", volunteer_id: null };
    expect(canAdvance(r, "helper", "volunteer")).toBe(true);
    expect(canAdvance(r, "elderly", "elderly")).toBe(false);
  });
  it("only the assigned volunteer can progress accepted assistance", () => {
    const r = { status: "Accepted", elderly_id: "elderly", volunteer_id: "helper" };
    expect(canAdvance(r, "other", "volunteer")).toBe(false);
    expect(canAdvance(r, "helper", "volunteer")).toBe(true);
  });
});
