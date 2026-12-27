import { describe, expect, it } from "vitest";
import type { Clock } from "../src/application/Clock";
import { ServiceDeskService } from "../src/application/ServiceDeskService";
import { DomainError } from "../src/domain/DomainError";
import { InMemoryServiceRequestRepository } from "../src/infrastructure/InMemoryServiceRequestRepository";
import { LocalStorageServiceRequestRepository } from "../src/infrastructure/LocalStorageServiceRequestRepository";

class FixedClock implements Clock {
  public now(): Date {
    return new Date("2026-12-27T12:00:00.000Z");
  }
}

function makeService(): ServiceDeskService {
  return new ServiceDeskService(
    new InMemoryServiceRequestRepository(),
    new FixedClock(),
  );
}

const ALL = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  sort: "newest",
} as const;

describe("ServiceDeskService", () => {
  it("seeds demonstration data once and only once", () => {
    const service = makeService();
    service.ensureSeeded();
    expect(service.total()).toBe(6);
    service.ensureSeeded();
    expect(service.total()).toBe(6);
    const titles = service.list(ALL).map((request) => request.title);
    expect(titles.every((title) => title.startsWith("Demo:"))).toBe(true);
  });

  it("creates a request through the domain rules", () => {
    const service = makeService();
    service.ensureSeeded();
    const created = service.create({
      title: "Keyboard trap in the dialog",
      description: "Focus cannot leave the confirmation dialog with Tab.",
      requesterName: "Test Person",
      requesterEmail: "test@example.org",
      category: "accessibility",
      priority: "high",
    });
    expect(created.status).toBe("open");
    expect(created.createdAt).toBe("2026-12-27T12:00:00.000Z");
    expect(service.total()).toBe(7);
    expect(service.detail(created.id).title).toBe(
      "Keyboard trap in the dialog",
    );
  });

  it("rejects invalid creation input with a domain error", () => {
    const service = makeService();
    expect(() =>
      service.create({
        title: "Hi",
        description: "short",
        requesterName: "T",
        requesterEmail: "nope",
        category: "accessibility",
        priority: "high",
      }),
    ).toThrow(DomainError);
  });

  it("persists lifecycle transitions through the repository", () => {
    const service = makeService();
    service.ensureSeeded();
    service.start("demo-001");
    expect(service.detail("demo-001").status).toBe("in-progress");
    service.resolve("demo-001", "Tagged PDF published and verified.");
    expect(service.detail("demo-001").status).toBe("resolved");
    service.close("demo-001");
    expect(service.detail("demo-001").status).toBe("closed");
    expect(service.countsByStatus().closed).toBe(1);
  });

  it("refuses to close a request without a resolution", () => {
    const service = makeService();
    service.ensureSeeded();
    expect(() => service.close("demo-003")).toThrow(
      "cannot be closed without a resolution",
    );
  });

  it("filters and searches through the query object", () => {
    const service = makeService();
    service.ensureSeeded();
    const accessibility = service.list({
      ...ALL,
      category: "accessibility",
    });
    expect(accessibility).toHaveLength(2);
    const searched = service.list({ ...ALL, search: "screen reader" });
    expect(searched.map((request) => request.id)).toEqual(["demo-001"]);
  });

  it("restores demo data on reset", () => {
    const service = makeService();
    service.ensureSeeded();
    service.start("demo-001");
    service.resetToDemoData();
    expect(service.detail("demo-001").status).toBe("open");
    expect(service.total()).toBe(6);
  });
});

describe("LocalStorageServiceRequestRepository", () => {
  it("round-trips requests through localStorage", () => {
    window.localStorage.clear();
    const repository = new LocalStorageServiceRequestRepository(
      window.localStorage,
      "test.requests",
    );
    const service = new ServiceDeskService(repository, new FixedClock());
    expect(repository.hasStoredData()).toBe(false);
    service.ensureSeeded();
    expect(repository.hasStoredData()).toBe(true);
    const reloaded = new ServiceDeskService(
      new LocalStorageServiceRequestRepository(
        window.localStorage,
        "test.requests",
      ),
      new FixedClock(),
    );
    expect(reloaded.total()).toBe(6);
    expect(reloaded.detail("demo-006").status).toBe("resolved");
  });

  it("tolerates corrupted stored data", () => {
    window.localStorage.setItem("test.corrupt", "{not json");
    const repository = new LocalStorageServiceRequestRepository(
      window.localStorage,
      "test.corrupt",
    );
    expect(repository.load().isEmpty()).toBe(true);
    window.localStorage.setItem("test.corrupt", JSON.stringify({ nope: 1 }));
    expect(repository.load().isEmpty()).toBe(true);
  });
});
