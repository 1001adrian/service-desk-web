import { Category } from "../domain/Category";
import { Priority } from "../domain/Priority";
import { RequestDescription } from "../domain/RequestDescription";
import { Requester } from "../domain/Requester";
import { RequestId } from "../domain/RequestId";
import { RequestTitle } from "../domain/RequestTitle";
import { Resolution } from "../domain/Resolution";
import { ServiceRequest } from "../domain/ServiceRequest";
import type { ServiceRequestSnapshot } from "../domain/ServiceRequestSnapshot";
import { Status } from "../domain/Status";

export class ServiceRequestMapper {
  public static toRecord(
    snapshot: ServiceRequestSnapshot,
  ): Record<string, string | null> {
    return {
      id: snapshot.id,
      title: snapshot.title,
      description: snapshot.description,
      requesterName: snapshot.requesterName,
      requesterEmail: snapshot.requesterEmail,
      category: snapshot.category,
      priority: snapshot.priority,
      status: snapshot.status,
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
      resolutionNote: snapshot.resolutionNote,
      resolvedAt: snapshot.resolvedAt,
    };
  }

  public static fromRecord(
    record: Record<string, unknown>,
  ): ServiceRequest {
    return ServiceRequest.restore({
      id: RequestId.from(String(record.id ?? "")),
      title: RequestTitle.from(String(record.title ?? "")),
      description: RequestDescription.from(
        String(record.description ?? ""),
      ),
      requester: Requester.from(
        String(record.requesterName ?? ""),
        String(record.requesterEmail ?? ""),
      ),
      category: Category.from(String(record.category ?? "")),
      priority: Priority.from(String(record.priority ?? "")),
      status: Status.from(String(record.status ?? "")),
      createdAt: new Date(String(record.createdAt ?? "")),
      updatedAt: new Date(String(record.updatedAt ?? "")),
      resolution: ServiceRequestMapper.resolutionFrom(record),
    });
  }

  private static resolutionFrom(
    record: Record<string, unknown>,
  ): Resolution | null {
    if (typeof record.resolutionNote !== "string") {
      return null;
    }
    if (typeof record.resolvedAt !== "string") {
      return null;
    }
    return Resolution.from(
      record.resolutionNote,
      new Date(record.resolvedAt),
    );
  }
}
