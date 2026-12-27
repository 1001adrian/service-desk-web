import type { ServiceRequestRepository } from "../application/ServiceRequestRepository";
import { ServiceRequestCollection } from "../domain/ServiceRequestCollection";
import { ServiceRequestMapper } from "./ServiceRequestMapper";

export class InMemoryServiceRequestRepository
  implements ServiceRequestRepository
{
  private records: Record<string, string | null>[] | null;

  public constructor() {
    this.records = null;
  }

  public load(): ServiceRequestCollection {
    if (this.records === null) {
      return ServiceRequestCollection.empty();
    }
    return new ServiceRequestCollection(
      this.records.map((record) =>
        ServiceRequestMapper.fromRecord(record),
      ),
    );
  }

  public save(collection: ServiceRequestCollection): void {
    this.records = collection
      .snapshots()
      .map((snapshot) => ServiceRequestMapper.toRecord(snapshot));
  }

  public hasStoredData(): boolean {
    return this.records !== null;
  }
}
