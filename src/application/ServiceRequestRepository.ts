import type { ServiceRequestCollection } from "../domain/ServiceRequestCollection";

export interface ServiceRequestRepository {
  load(): ServiceRequestCollection;
  save(collection: ServiceRequestCollection): void;
  hasStoredData(): boolean;
}
