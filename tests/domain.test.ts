import { describe, expect, it } from "vitest";
import { Category } from "../src/domain/Category";
import { DomainError } from "../src/domain/DomainError";
import { Priority } from "../src/domain/Priority";
import { RequestDescription } from "../src/domain/RequestDescription";
import { Requester } from "../src/domain/Requester";
import { RequestId } from "../src/domain/RequestId";
import { RequestQuery } from "../src/domain/RequestQuery";
import { RequestTitle } from "../src/domain/RequestTitle";
import { Resolution } from "../src/domain/Resolution";
import {
  ServiceRequest,
  type ServiceRequestState,
} from "../src/domain/ServiceRequest";
import { ServiceRequestCollection } from "../src/domain/ServiceRequestCollection";
import { Status } from "../src/domain/Status";

function makeRequest(
  overrides: Partial<{
    id: string;
    title: string;
    category: string;
    priority: string;
    createdAt: Date;
  }> = {},
): ServiceRequest {
  return ServiceRequest.open({
    id: RequestId.from(overrides.id ?? "req-1"),
    title: RequestTitle.from(overrides.title ?? "Cannot access the service"),
    description: RequestDescription.from(
      "The service returns to the home page after sign-in.",
    ),
    requester: Requester.from("Test Person", "test@example.org"),
    category: Category.from(overrides.category ?? "access"),
    priority: Priority.from(overrides.priority ?? "normal"),
    createdAt: overrides.createdAt ?? new Date("2026-12-20T10:00:00.000Z"),
  });
}

function makeState(
  overrides: Partial<ServiceRequestState> = {},
): ServiceRequestState {
  return {
    id: RequestId.from("req-1"),
    title: RequestTitle.from("Cannot access the service"),
    description: RequestDescription.from(
      "The service returns to the home page after sign-in.",
    ),
    requester: Requester.from("Test Person", "test@example.org"),
    category: Category.from("access"),
    priority: Priority.from("normal"),
    status: Status.open(),
    createdAt: new Date("2026-12-20T10:00:00.000Z"),
    updatedAt: new Date("2026-12-20T10:00:00.000Z"),
    resolution: null,
    ...overrides,
  };
}

describe("value objects", () => {
  it("rejects a title that is too short", () => {
    expect(() => RequestTitle.from("Hi")).toThrow(DomainError);
  });

  it("trims and keeps a valid title", () => {
    expect(RequestTitle.from("  Valid title  ").toString()).toBe(
      "Valid title",
    );
  });

  it("rejects a description that is too short", () => {
    expect(() => RequestDescription.from("short")).toThrow(
      "at least 10 characters",
    );
  });

  it("rejects an invalid requester email", () => {
    expect(() => Requester.from("Test Person", "not-an-email")).toThrow(
      DomainError,
    );
  });

  it("normalises the requester email to lower case", () => {
    expect(
      Requester.from("Test Person", "TEST@Example.ORG").emailText(),
    ).toBe("test@example.org");
  });

  it("rejects unknown category, priority and id values", () => {
    expect(() => Category.from("billing")).toThrow(DomainError);
    expect(() => Priority.from("critical")).toThrow(DomainError);
    expect(() => RequestId.from("   ")).toThrow(DomainError);
  });

  it("orders priorities by weight", () => {
    expect(Priority.from("urgent").compareTo(Priority.from("low"))).toBe(3);
    expect(Priority.from("low").compareTo(Priority.from("urgent"))).toBe(-3);
  });
});

describe("ServiceRequest lifecycle", () => {
  it("starts open and can be started", () => {
    const request = makeRequest();
    expect(request.snapshot().status).toBe("open");
    request.start(new Date("2026-12-20T11:00:00.000Z"));
    expect(request.snapshot().status).toBe("in-progress");
    expect(request.snapshot().updatedAt).toBe("2026-12-20T11:00:00.000Z");
  });

  it("cannot be started twice", () => {
    const request = makeRequest();
    request.start(new Date());
    expect(() => request.start(new Date())).toThrow(
      "Only an open request can be started",
    );
  });

  it("cannot be resolved before it is started", () => {
    const request = makeRequest();
    expect(() =>
      request.resolve("Fixed the sign-in loop.", new Date()),
    ).toThrow("Start it first");
  });

  it("cannot be closed without a resolution", () => {
    const request = makeRequest();
    expect(() => request.close(new Date())).toThrow(
      "cannot be closed without a resolution",
    );
    request.start(new Date());
    expect(() => request.close(new Date())).toThrow(
      "cannot be closed without a resolution",
    );
  });

  it("requires a meaningful resolution note", () => {
    const request = makeRequest();
    request.start(new Date());
    expect(() => request.resolve("ok", new Date())).toThrow(
      "at least 5 characters",
    );
  });

  it("walks the full lifecycle open to closed", () => {
    const request = makeRequest();
    request.start(new Date("2026-12-20T11:00:00.000Z"));
    request.resolve(
      "Sign-in loop fixed and verified with the requester.",
      new Date("2026-12-21T09:00:00.000Z"),
    );
    expect(request.snapshot().status).toBe("resolved");
    expect(request.snapshot().resolutionNote).toContain("Sign-in loop");
    request.close(new Date("2026-12-22T09:00:00.000Z"));
    expect(request.snapshot().status).toBe("closed");
  });

  it("cannot change state once closed", () => {
    const request = makeRequest();
    request.start(new Date());
    request.resolve("Done and verified.", new Date());
    request.close(new Date());
    expect(() => request.start(new Date())).toThrow(DomainError);
    expect(() => request.reopen(new Date())).toThrow(DomainError);
    expect(() => request.close(new Date())).toThrow(DomainError);
  });

  it("can be reopened from resolved, clearing the resolution", () => {
    const request = makeRequest();
    request.start(new Date());
    request.resolve("Done and verified.", new Date());
    request.reopen(new Date());
    expect(request.snapshot().status).toBe("in-progress");
    expect(request.snapshot().resolutionNote).toBeNull();
  });

  it("refuses to restore a closed request without a resolution", () => {
    expect(() =>
      ServiceRequest.restore(
        makeState({ status: Status.from("closed"), resolution: null }),
      ),
    ).toThrow("A closed request must have a resolution");
  });

  it("refuses to restore a resolved request without a resolution", () => {
    expect(() =>
      ServiceRequest.restore(
        makeState({ status: Status.from("resolved"), resolution: null }),
      ),
    ).toThrow("A resolved request must have a resolution");
  });

  it("refuses to restore an open request that has a resolution", () => {
    const resolution = Resolution.from(
      "Fixed the sign-in loop.",
      new Date("2026-12-21T09:00:00.000Z"),
    );
    expect(() =>
      ServiceRequest.restore(
        makeState({ status: Status.from("open"), resolution }),
      ),
    ).toThrow("must not have a resolution");
  });

  it("refuses to restore a request in progress that has a resolution", () => {
    const resolution = Resolution.from(
      "Fixed the sign-in loop.",
      new Date("2026-12-21T09:00:00.000Z"),
    );
    expect(() =>
      ServiceRequest.restore(
        makeState({ status: Status.from("in-progress"), resolution }),
      ),
    ).toThrow("must not have a resolution");
  });

  it("restores a resolved request that has a resolution", () => {
    const request = ServiceRequest.restore(
      makeState({
        status: Status.from("resolved"),
        resolution: Resolution.from(
          "Fixed the sign-in loop.",
          new Date("2026-12-21T09:00:00.000Z"),
        ),
      }),
    );
    expect(request.snapshot().status).toBe("resolved");
    expect(request.snapshot().resolutionNote).toBe(
      "Fixed the sign-in loop.",
    );
  });

  it("does not keep the restored state by reference", () => {
    const resolvedAt = new Date("2026-12-21T09:00:00.000Z");
    const state = makeState({
      status: Status.from("resolved"),
      resolution: Resolution.from("Fixed the sign-in loop.", resolvedAt),
    });
    const request = ServiceRequest.restore(state);
    state.status = Status.from("closed");
    state.title = RequestTitle.from("A different title entirely");
    state.createdAt.setTime(0);
    state.updatedAt.setTime(0);
    state.resolution = null;
    resolvedAt.setTime(0);
    expect(request.snapshot().status).toBe("resolved");
    expect(request.snapshot().title).toBe("Cannot access the service");
    expect(request.snapshot().createdAt).toBe("2026-12-20T10:00:00.000Z");
    expect(request.snapshot().updatedAt).toBe("2026-12-20T10:00:00.000Z");
    expect(request.snapshot().resolutionNote).toBe(
      "Fixed the sign-in loop.",
    );
    expect(request.snapshot().resolvedAt).toBe("2026-12-21T09:00:00.000Z");
  });

  it("does not mutate the caller's state when the request changes", () => {
    const state = makeState();
    const request = ServiceRequest.restore(state);
    request.start(new Date("2026-12-20T11:00:00.000Z"));
    expect(request.snapshot().status).toBe("in-progress");
    expect(state.status.codeText()).toBe("open");
    expect(state.updatedAt.toISOString()).toBe("2026-12-20T10:00:00.000Z");
  });
});

describe("ServiceRequestCollection and RequestQuery", () => {
  const collection = new ServiceRequestCollection([
    makeRequest({
      id: "a",
      title: "Alpha access problem",
      priority: "low",
      category: "access",
      createdAt: new Date("2026-12-18T10:00:00.000Z"),
    }),
    makeRequest({
      id: "b",
      title: "Beta content update",
      priority: "urgent",
      category: "content",
      createdAt: new Date("2026-12-20T10:00:00.000Z"),
    }),
    makeRequest({
      id: "c",
      title: "Gamma access problem",
      priority: "high",
      category: "access",
      createdAt: new Date("2026-12-19T10:00:00.000Z"),
    }),
  ]);

  it("searches title, description and requester case-insensitively", () => {
    const results = collection.query(
      new RequestQuery({
        search: "ACCESS PROBLEM",
        status: "all",
        category: "all",
        priority: "all",
        sort: "newest",
      }),
    );
    expect(results.map((result) => result.id)).toEqual(["c", "a"]);
  });

  it("filters by category and priority together", () => {
    const results = collection.query(
      new RequestQuery({
        search: "",
        status: "open",
        category: "access",
        priority: "high",
        sort: "newest",
      }),
    );
    expect(results.map((result) => result.id)).toEqual(["c"]);
  });

  it("sorts by priority descending and by title", () => {
    const byPriority = collection.query(
      new RequestQuery({
        search: "",
        status: "all",
        category: "all",
        priority: "all",
        sort: "priority-desc",
      }),
    );
    expect(byPriority.map((result) => result.id)).toEqual(["b", "c", "a"]);
    const byTitle = collection.query(
      new RequestQuery({
        search: "",
        status: "all",
        category: "all",
        priority: "all",
        sort: "title-asc",
      }),
    );
    expect(byTitle.map((result) => result.id)).toEqual(["a", "b", "c"]);
  });

  it("counts requests by status", () => {
    expect(collection.countByStatus()).toEqual({
      open: 3,
      "in-progress": 0,
      resolved: 0,
      closed: 0,
    });
  });

  it("throws when finding an unknown id", () => {
    expect(() => collection.find(RequestId.from("missing"))).toThrow(
      "was not found",
    );
  });
});
