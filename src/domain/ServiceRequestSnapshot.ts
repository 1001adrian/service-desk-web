import type { CategoryCode } from "./Category";
import type { PriorityCode } from "./Priority";
import type { StatusCode } from "./Status";

export interface ServiceRequestSnapshot {
  id: string;
  title: string;
  description: string;
  requesterName: string;
  requesterEmail: string;
  category: CategoryCode;
  categoryLabel: string;
  priority: PriorityCode;
  priorityLabel: string;
  status: StatusCode;
  statusLabel: string;
  createdAt: string;
  updatedAt: string;
  resolutionNote: string | null;
  resolvedAt: string | null;
}
