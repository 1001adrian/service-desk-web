import { Category } from "./Category";
import { Priority } from "./Priority";
import type { ServiceRequest } from "./ServiceRequest";
import { Status } from "./Status";

export type SortOrder =
  | "newest"
  | "oldest"
  | "priority-desc"
  | "priority-asc"
  | "title-asc"
  | "recently-updated";

export interface RequestQueryInput {
  search: string;
  status: string;
  category: string;
  priority: string;
  sort: SortOrder;
}

export class RequestQuery {
  private readonly input: RequestQueryInput;

  public constructor(input: RequestQueryInput) {
    this.input = input;
  }

  public static empty(): RequestQuery {
    return new RequestQuery({
      search: "",
      status: "all",
      category: "all",
      priority: "all",
      sort: "newest",
    });
  }

  public accepts(request: ServiceRequest): boolean {
    return (
      request.matchesSearch(this.input.search) &&
      this.acceptsStatus(request) &&
      this.acceptsCategory(request) &&
      this.acceptsPriority(request)
    );
  }

  public compare(
    first: ServiceRequest,
    second: ServiceRequest,
  ): number {
    if (this.input.sort === "oldest") {
      return first.compareCreatedAtTo(second);
    }
    if (this.input.sort === "priority-desc") {
      return second.comparePriorityTo(first);
    }
    if (this.input.sort === "priority-asc") {
      return first.comparePriorityTo(second);
    }
    if (this.input.sort === "title-asc") {
      return first.compareTitleTo(second);
    }
    if (this.input.sort === "recently-updated") {
      return second.compareUpdatedAtTo(first);
    }
    return second.compareCreatedAtTo(first);
  }

  private acceptsStatus(request: ServiceRequest): boolean {
    if (this.input.status === "all") {
      return true;
    }
    return request.hasStatus(Status.from(this.input.status));
  }

  private acceptsCategory(request: ServiceRequest): boolean {
    if (this.input.category === "all") {
      return true;
    }
    return request.hasCategory(Category.from(this.input.category));
  }

  private acceptsPriority(request: ServiceRequest): boolean {
    if (this.input.priority === "all") {
      return true;
    }
    return request.hasPriority(Priority.from(this.input.priority));
  }
}
