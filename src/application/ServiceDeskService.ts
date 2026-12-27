import { Category } from "../domain/Category";
import { Priority } from "../domain/Priority";
import { RequestDescription } from "../domain/RequestDescription";
import { Requester } from "../domain/Requester";
import { RequestId } from "../domain/RequestId";
import { RequestQuery } from "../domain/RequestQuery";
import type { RequestQueryInput } from "../domain/RequestQuery";
import { RequestTitle } from "../domain/RequestTitle";
import { ServiceRequest } from "../domain/ServiceRequest";
import type { ServiceRequestCollection } from "../domain/ServiceRequestCollection";
import type { ServiceRequestSnapshot } from "../domain/ServiceRequestSnapshot";
import type { Clock } from "./Clock";
import { SeedRequests } from "./SeedRequests";
import type { ServiceRequestRepository } from "./ServiceRequestRepository";

export interface CreateRequestInput {
  title: string;
  description: string;
  requesterName: string;
  requesterEmail: string;
  category: string;
  priority: string;
}

export class ServiceDeskService {
  private readonly repository: ServiceRequestRepository;
  private readonly clock: Clock;

  public constructor(
    repository: ServiceRequestRepository,
    clock: Clock,
  ) {
    this.repository = repository;
    this.clock = clock;
  }

  public ensureSeeded(): void {
    if (this.repository.hasStoredData()) {
      return;
    }
    this.repository.save(SeedRequests.collection());
  }

  public list(input: RequestQueryInput): ServiceRequestSnapshot[] {
    return this.repository.load().query(new RequestQuery(input));
  }

  public detail(id: string): ServiceRequestSnapshot {
    return this.repository
      .load()
      .find(RequestId.from(id))
      .snapshot();
  }

  public countsByStatus(): Record<string, number> {
    return this.repository.load().countByStatus();
  }

  public total(): number {
    return this.repository.load().size();
  }

  public create(input: CreateRequestInput): ServiceRequestSnapshot {
    const request = ServiceRequest.open({
      id: RequestId.generate(),
      title: RequestTitle.from(input.title),
      description: RequestDescription.from(input.description),
      requester: Requester.from(input.requesterName, input.requesterEmail),
      category: Category.from(input.category),
      priority: Priority.from(input.priority),
      createdAt: this.clock.now(),
    });
    const updated = this.repository.load().add(request);
    this.repository.save(updated);
    return request.snapshot();
  }

  public start(id: string): ServiceRequestSnapshot {
    return this.transition(id, (request) => request.start(this.clock.now()));
  }

  public resolve(id: string, note: string): ServiceRequestSnapshot {
    return this.transition(id, (request) =>
      request.resolve(note, this.clock.now()),
    );
  }

  public close(id: string): ServiceRequestSnapshot {
    return this.transition(id, (request) => request.close(this.clock.now()));
  }

  public reopen(id: string): ServiceRequestSnapshot {
    return this.transition(id, (request) =>
      request.reopen(this.clock.now()),
    );
  }

  public resetToDemoData(): void {
    this.repository.save(SeedRequests.collection());
  }

  private transition(
    id: string,
    action: (request: ServiceRequest) => void,
  ): ServiceRequestSnapshot {
    const collection: ServiceRequestCollection = this.repository.load();
    const request = collection.find(RequestId.from(id));
    action(request);
    this.repository.save(collection.replace(request));
    return request.snapshot();
  }
}
