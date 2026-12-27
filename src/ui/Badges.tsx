import type { ServiceRequestSnapshot } from "../domain/ServiceRequestSnapshot";

export function StatusBadge({
  request,
}: {
  request: ServiceRequestSnapshot;
}) {
  return (
    <span className={`badge badge-status-${request.status}`}>
      <span className="badge-dot" aria-hidden="true" />
      {request.statusLabel}
    </span>
  );
}

export function PriorityBadge({
  request,
}: {
  request: ServiceRequestSnapshot;
}) {
  return (
    <span className={`badge badge-priority-${request.priority}`}>
      {request.priorityLabel} priority
    </span>
  );
}

export function CategoryBadge({
  request,
}: {
  request: ServiceRequestSnapshot;
}) {
  return <span className="badge badge-category">{request.categoryLabel}</span>;
}
