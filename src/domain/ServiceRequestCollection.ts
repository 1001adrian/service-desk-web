import { DomainError } from "./DomainError";
import type { RequestId } from "./RequestId";
import type { RequestQuery } from "./RequestQuery";
import type { ServiceRequest } from "./ServiceRequest";
import type { ServiceRequestSnapshot } from "./ServiceRequestSnapshot";
import { Status } from "./Status";

export class ServiceRequestCollection {
  private readonly requests: ServiceRequest[];

  public constructor(requests: ServiceRequest[]) {
    this.requests = [...requests];
  }

  public static empty(): ServiceRequestCollection {
    return new ServiceRequestCollection([]);
  }

  public add(request: ServiceRequest): ServiceRequestCollection {
    return new ServiceRequestCollection([...this.requests, request]);
  }

  public replace(request: ServiceRequest): ServiceRequestCollection {
    return new ServiceRequestCollection(
      this.requests.map((existing) =>
        existing.snapshot().id === request.snapshot().id
          ? request
          : existing,
      ),
    );
  }

  public find(id: RequestId): ServiceRequest {
    const found = this.requests.find((request) => request.hasId(id));
    if (found === undefined) {
      throw new DomainError(`Request ${id.toString()} was not found.`);
    }
    return found;
  }

  public query(query: RequestQuery): ServiceRequestSnapshot[] {
    return this.requests
      .filter((request) => query.accepts(request))
      .sort((first, second) => query.compare(first, second))
      .map((request) => request.snapshot());
  }

  public snapshots(): ServiceRequestSnapshot[] {
    return this.requests.map((request) => request.snapshot());
  }

  public countByStatus(): Record<string, number> {
    const counts: Record<string, number> = {};
    Status.all().forEach((status) => {
      counts[status.codeText()] = this.requests.filter((request) =>
        request.hasStatus(status),
      ).length;
    });
    return counts;
  }

  public size(): number {
    return this.requests.length;
  }

  public isEmpty(): boolean {
    return this.requests.length === 0;
  }
}
