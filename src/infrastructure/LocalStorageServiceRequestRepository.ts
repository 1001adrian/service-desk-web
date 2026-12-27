import type { ServiceRequestRepository } from "../application/ServiceRequestRepository";
import { ServiceRequestCollection } from "../domain/ServiceRequestCollection";
import { ServiceRequestMapper } from "./ServiceRequestMapper";

export class LocalStorageServiceRequestRepository
  implements ServiceRequestRepository
{
  private readonly storage: Storage;
  private readonly key: string;

  public constructor(
    storage: Storage = window.localStorage,
    key = "service-desk-web.requests.v1",
  ) {
    this.storage = storage;
    this.key = key;
  }

  public load(): ServiceRequestCollection {
    const raw = this.storage.getItem(this.key);
    if (raw === null) {
      return ServiceRequestCollection.empty();
    }
    return this.parse(raw);
  }

  public save(collection: ServiceRequestCollection): void {
    const records = collection
      .snapshots()
      .map((snapshot) => ServiceRequestMapper.toRecord(snapshot));
    this.storage.setItem(this.key, JSON.stringify(records));
  }

  public hasStoredData(): boolean {
    return this.storage.getItem(this.key) !== null;
  }

  private parse(raw: string): ServiceRequestCollection {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return ServiceRequestCollection.empty();
      }
      return new ServiceRequestCollection(
        parsed.map((record) =>
          ServiceRequestMapper.fromRecord(
            record as Record<string, unknown>,
          ),
        ),
      );
    } catch {
      return ServiceRequestCollection.empty();
    }
  }
}
