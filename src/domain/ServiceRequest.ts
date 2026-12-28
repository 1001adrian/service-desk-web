import { Category } from "./Category";
import { DomainError } from "./DomainError";
import { Priority } from "./Priority";
import { RequestDescription } from "./RequestDescription";
import { Requester } from "./Requester";
import { RequestId } from "./RequestId";
import { RequestTitle } from "./RequestTitle";
import { Resolution } from "./Resolution";
import type { ServiceRequestSnapshot } from "./ServiceRequestSnapshot";
import { Status } from "./Status";

export interface ServiceRequestState {
  id: RequestId;
  title: RequestTitle;
  description: RequestDescription;
  requester: Requester;
  category: Category;
  priority: Priority;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
  resolution: Resolution | null;
}

export class ServiceRequest {
  private readonly state: ServiceRequestState;

  private constructor(state: ServiceRequestState) {
    this.state = {
      ...state,
      createdAt: new Date(state.createdAt.getTime()),
      updatedAt: new Date(state.updatedAt.getTime()),
      resolution: ServiceRequest.copyResolution(state.resolution),
    };
  }

  private static copyResolution(
    resolution: Resolution | null,
  ): Resolution | null {
    if (resolution === null) {
      return null;
    }
    return Resolution.from(
      resolution.noteText(),
      new Date(resolution.resolvedAtIso()),
    );
  }

  public static open(input: {
    id: RequestId;
    title: RequestTitle;
    description: RequestDescription;
    requester: Requester;
    category: Category;
    priority: Priority;
    createdAt: Date;
  }): ServiceRequest {
    return new ServiceRequest({
      ...input,
      status: Status.open(),
      updatedAt: input.createdAt,
      resolution: null,
    });
  }

  public static restore(state: ServiceRequestState): ServiceRequest {
    if (
      (state.status.isClosed() || state.status.isResolved()) &&
      state.resolution === null
    ) {
      throw new DomainError(
        `A ${state.status.label().toLowerCase()} request must have a resolution. The stored data is inconsistent.`,
      );
    }
    if (
      (state.status.isOpen() || state.status.isInProgress()) &&
      state.resolution !== null
    ) {
      throw new DomainError(
        `A request that is ${state.status.label().toLowerCase()} must not have a resolution. The stored data is inconsistent.`,
      );
    }
    return new ServiceRequest(state);
  }

  public start(now: Date): void {
    if (!this.state.status.isOpen()) {
      throw new DomainError(
        `Only an open request can be started. This request is ${this.state.status.label().toLowerCase()}.`,
      );
    }
    this.state.status = Status.from("in-progress");
    this.state.updatedAt = now;
  }

  public resolve(note: string, now: Date): void {
    if (!this.state.status.isInProgress()) {
      throw new DomainError(
        `Only a request in progress can be resolved. This request is ${this.state.status.label().toLowerCase()}. Start it first.`,
      );
    }
    this.state.resolution = Resolution.from(note, now);
    this.state.status = Status.from("resolved");
    this.state.updatedAt = now;
  }

  public close(now: Date): void {
    if (this.state.resolution === null) {
      throw new DomainError(
        "A request cannot be closed without a resolution. Resolve it first.",
      );
    }
    if (!this.state.status.isResolved()) {
      throw new DomainError(
        `Only a resolved request can be closed. This request is ${this.state.status.label().toLowerCase()}.`,
      );
    }
    this.state.status = Status.from("closed");
    this.state.updatedAt = now;
  }

  public reopen(now: Date): void {
    if (!this.state.status.isResolved()) {
      throw new DomainError(
        `Only a resolved request can be reopened. This request is ${this.state.status.label().toLowerCase()}.`,
      );
    }
    this.state.status = Status.from("in-progress");
    this.state.resolution = null;
    this.state.updatedAt = now;
  }

  public hasId(id: RequestId): boolean {
    return this.state.id.equals(id);
  }

  public matchesSearch(term: string): boolean {
    const needle = term.trim();
    if (needle.length === 0) {
      return true;
    }
    return (
      this.state.title.contains(needle) ||
      this.state.description.contains(needle) ||
      this.state.requester.matches(needle) ||
      this.state.id.toString().includes(needle)
    );
  }

  public hasStatus(status: Status): boolean {
    return this.state.status.equals(status);
  }

  public hasCategory(category: Category): boolean {
    return this.state.category.equals(category);
  }

  public hasPriority(priority: Priority): boolean {
    return this.state.priority.equals(priority);
  }

  public comparePriorityTo(other: ServiceRequest): number {
    return this.state.priority.compareTo(other.state.priority);
  }

  public compareTitleTo(other: ServiceRequest): number {
    return this.state.title.compareTo(other.state.title);
  }

  public compareCreatedAtTo(other: ServiceRequest): number {
    return this.state.createdAt.getTime() - other.state.createdAt.getTime();
  }

  public compareUpdatedAtTo(other: ServiceRequest): number {
    return this.state.updatedAt.getTime() - other.state.updatedAt.getTime();
  }

  public snapshot(): ServiceRequestSnapshot {
    return {
      id: this.state.id.toString(),
      title: this.state.title.toString(),
      description: this.state.description.toString(),
      requesterName: this.state.requester.nameText(),
      requesterEmail: this.state.requester.emailText(),
      category: this.state.category.codeText(),
      categoryLabel: this.state.category.label(),
      priority: this.state.priority.codeText(),
      priorityLabel: this.state.priority.label(),
      status: this.state.status.codeText(),
      statusLabel: this.state.status.label(),
      createdAt: this.state.createdAt.toISOString(),
      updatedAt: this.state.updatedAt.toISOString(),
      resolutionNote: this.state.resolution?.noteText() ?? null,
      resolvedAt: this.state.resolution?.resolvedAtIso() ?? null,
    };
  }
}
