import type { ServiceRequestSnapshot } from "../domain/ServiceRequestSnapshot";
import { CategoryBadge, PriorityBadge, StatusBadge } from "./Badges";
import { formatDate } from "./formatDate";

interface RequestListProps {
  requests: ServiceRequestSnapshot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClearFilters: () => void;
}

export function RequestList({
  requests,
  selectedId,
  onSelect,
  onClearFilters,
}: RequestListProps) {
  if (requests.length === 0) {
    return (
      <section className="panel empty-state" aria-labelledby="empty-heading">
        <p className="empty-icon" aria-hidden="true">
          ◎
        </p>
        <h2 id="empty-heading">No requests match these filters</h2>
        <p>
          Try a shorter search term, or clear the filters to see every
          request again.
        </p>
        <button
          type="button"
          className="button button-primary"
          onClick={onClearFilters}
        >
          Clear filters
        </button>
      </section>
    );
  }
  return (
    <section aria-labelledby="list-heading">
      <h2 className="visually-hidden" id="list-heading">
        Service requests
      </h2>
      <ul className="request-list">
        {requests.map((request) => (
          <li key={request.id}>
            <article
              className={
                request.id === selectedId
                  ? "request-card request-card-selected"
                  : "request-card"
              }
            >
              <div className="request-card-badges">
                <StatusBadge request={request} />
                <PriorityBadge request={request} />
                <CategoryBadge request={request} />
              </div>
              <h3 className="request-card-title">
                <button
                  type="button"
                  className="request-card-link"
                  aria-current={request.id === selectedId ? "true" : undefined}
                  onClick={() => onSelect(request.id)}
                >
                  {request.title}
                </button>
              </h3>
              <p className="request-card-meta">
                {request.requesterName} · {request.id} · opened{" "}
                {formatDate(request.createdAt)}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
