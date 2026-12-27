import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { ServiceRequestSnapshot } from "../domain/ServiceRequestSnapshot";
import { CategoryBadge, PriorityBadge, StatusBadge } from "./Badges";
import { formatDate } from "./formatDate";

interface RequestDetailProps {
  request: ServiceRequestSnapshot | null;
  onStart: (id: string) => string | null;
  onResolve: (id: string, note: string) => string | null;
  onClose: (id: string) => string | null;
  onReopen: (id: string) => string | null;
}

const LIFECYCLE = ["open", "in-progress", "resolved", "closed"] as const;
const LIFECYCLE_LABELS: Record<(typeof LIFECYCLE)[number], string> = {
  open: "Open",
  "in-progress": "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

export function RequestDetail({
  request,
  onStart,
  onResolve,
  onClose,
  onReopen,
}: RequestDetailProps) {
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  if (request === null) {
    return (
      <section className="panel detail-empty" aria-labelledby="detail-heading">
        <h2 id="detail-heading">Request details</h2>
        <p>
          Select a request from the list to see its description, requester
          and lifecycle actions here.
        </p>
      </section>
    );
  }

  const currentIndex = LIFECYCLE.indexOf(request.status);

  useEffect(() => {
    if (actionError !== null) {
      errorRef.current?.focus();
    }
  }, [actionError]);

  function run(action: () => string | null) {
    const failure = action();
    setActionError(failure);
  }

  function handleResolve(event: FormEvent) {
    event.preventDefault();
    if (request === null) {
      return;
    }
    if (note.trim().length < 5) {
      setNoteError("Write a resolution note with at least 5 characters.");
      return;
    }
    setNoteError(null);
    run(() => onResolve(request.id, note));
    setNote("");
  }

  return (
    <section className="panel detail" aria-labelledby="detail-heading">
      <p className="detail-eyebrow">Request {request.id}</p>
      <h2 id="detail-heading">{request.title}</h2>
      <div className="request-card-badges">
        <StatusBadge request={request} />
        <PriorityBadge request={request} />
        <CategoryBadge request={request} />
      </div>
      <ol className="lifecycle" aria-label="Request lifecycle">
        {LIFECYCLE.map((step, index) => (
          <li
            key={step}
            className={
              index < currentIndex
                ? "lifecycle-step lifecycle-done"
                : index === currentIndex
                  ? "lifecycle-step lifecycle-current"
                  : "lifecycle-step"
            }
            aria-current={index === currentIndex ? "step" : undefined}
          >
            <span className="lifecycle-marker" aria-hidden="true">
              {index < currentIndex ? "✓" : index + 1}
            </span>
            {LIFECYCLE_LABELS[step]}
          </li>
        ))}
      </ol>
      {actionError !== null && (
        <div
          className="error-summary"
          role="alert"
          tabIndex={-1}
          ref={errorRef}
        >
          <h3>That action is not allowed</h3>
          <p>{actionError}</p>
        </div>
      )}
      <h3>Description</h3>
      <p className="detail-description">{request.description}</p>
      <dl className="detail-grid">
        <div>
          <dt>Requester</dt>
          <dd>
            {request.requesterName}
            <br />
            <a href={`mailto:${request.requesterEmail}`}>
              {request.requesterEmail}
            </a>
          </dd>
        </div>
        <div>
          <dt>Opened</dt>
          <dd>{formatDate(request.createdAt)}</dd>
        </div>
        <div>
          <dt>Last updated</dt>
          <dd>{formatDate(request.updatedAt)}</dd>
        </div>
        {request.resolutionNote !== null && (
          <div>
            <dt>Resolution</dt>
            <dd>
              {request.resolutionNote}
              {request.resolvedAt !== null && (
                <>
                  <br />
                  <span className="hint">
                    Resolved {formatDate(request.resolvedAt)}
                  </span>
                </>
              )}
            </dd>
          </div>
        )}
      </dl>
      <div className="detail-actions">
        {request.status === "open" && (
          <button
            type="button"
            className="button button-primary"
            onClick={() => run(() => onStart(request.id))}
          >
            Start working on it
          </button>
        )}
        {request.status === "resolved" && (
          <>
            <button
              type="button"
              className="button button-primary"
              onClick={() => run(() => onClose(request.id))}
            >
              Close request
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => run(() => onReopen(request.id))}
            >
              Reopen
            </button>
          </>
        )}
        {request.status === "closed" && (
          <p className="hint">
            This request is closed. Closed requests keep their resolution for
            the record and cannot change state.
          </p>
        )}
      </div>
      {request.status === "in-progress" && (
        <form className="resolve-form" onSubmit={handleResolve} noValidate>
          <div className="field">
            <label htmlFor="resolution-note">Resolution note *</label>
            <textarea
              id="resolution-note"
              rows={3}
              value={note}
              aria-required="true"
              aria-invalid={noteError ? "true" : undefined}
              aria-describedby={
                noteError
                  ? "hint-resolution error-resolution"
                  : "hint-resolution"
              }
              onChange={(event) => setNote(event.target.value)}
            />
            <p className="hint" id="hint-resolution">
              A request can only be closed after it is resolved with a note
              like this one.
            </p>
            {noteError !== null && (
              <p className="field-error" id="error-resolution">
                {noteError}
              </p>
            )}
          </div>
          <button type="submit" className="button button-primary">
            Resolve request
          </button>
        </form>
      )}
    </section>
  );
}
