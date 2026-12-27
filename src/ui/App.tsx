import { useMemo, useRef, useState } from "react";
import { SystemClock } from "../application/Clock";
import { ServiceDeskService } from "../application/ServiceDeskService";
import type { CreateRequestInput } from "../application/ServiceDeskService";
import type { RequestQueryInput } from "../domain/RequestQuery";
import type { ServiceRequestSnapshot } from "../domain/ServiceRequestSnapshot";
import { Status } from "../domain/Status";
import { LocalStorageServiceRequestRepository } from "../infrastructure/LocalStorageServiceRequestRepository";
import { CreateRequestForm } from "./CreateRequestForm";
import { RequestDetail } from "./RequestDetail";
import { RequestFilters } from "./RequestFilters";
import { RequestList } from "./RequestList";

function createService(): ServiceDeskService {
  const service = new ServiceDeskService(
    new LocalStorageServiceRequestRepository(),
    new SystemClock(),
  );
  service.ensureSeeded();
  return service;
}

const EMPTY_QUERY: RequestQueryInput = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  sort: "newest",
};

export function App() {
  const serviceRef = useRef<ServiceDeskService | null>(null);
  if (serviceRef.current === null) {
    serviceRef.current = createService();
  }
  const service = serviceRef.current;
  const [query, setQuery] = useState<RequestQueryInput>(EMPTY_QUERY);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [version, setVersion] = useState(0);

  const requests = useMemo(
    () => service.list(query),
    [service, query, version],
  );
  const counts = useMemo(
    () => service.countsByStatus(),
    [service, version],
  );
  const total = useMemo(() => service.total(), [service, version]);
  const selected: ServiceRequestSnapshot | null = useMemo(() => {
    if (selectedId === null) {
      return null;
    }
    try {
      return service.detail(selectedId);
    } catch {
      return null;
    }
  }, [service, selectedId, version]);

  function refresh(message: string) {
    setVersion((current) => current + 1);
    setAnnouncement(message);
  }

  function guard(action: () => ServiceRequestSnapshot, message: string) {
    try {
      const updated = action();
      refresh(`${message}: “${updated.title}” is now ${updated.statusLabel.toLowerCase()}.`);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unexpected error.";
    }
  }

  function handleCreate(input: CreateRequestInput): string | null {
    try {
      const created = service.create(input);
      setShowForm(false);
      setQuery(EMPTY_QUERY);
      setSelectedId(created.id);
      refresh(`Request created: “${created.title}”.`);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unexpected error.";
    }
  }

  function handleReset() {
    service.resetToDemoData();
    setSelectedId(null);
    setQuery(EMPTY_QUERY);
    setShowForm(false);
    refresh("Demo data restored. Six demonstration requests are loaded.");
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="hero">
        <div className="hero-inner">
          <p className="hero-eyebrow">Digital service desk</p>
          <h1>Every request, visible. Every step, accountable.</h1>
          <p className="hero-lede">
            A service-request panel for digital public services: search,
            filter, triage and resolve requests through a guarded lifecycle
            — open, in progress, resolved, closed — with accessibility built
            in, not bolted on.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="button button-hero"
              aria-expanded={showForm}
              onClick={() => setShowForm((current) => !current)}
            >
              {showForm ? "Hide the form" : "New service request"}
            </button>
            <button
              type="button"
              className="button button-hero-ghost"
              onClick={handleReset}
            >
              Restore demo data
            </button>
          </div>
          <p className="hero-note">
            Demonstration data only. Requests you create are stored in this
            browser's local storage and never leave your device.
          </p>
        </div>
      </header>
      <main className="layout" id="main" tabIndex={-1}>
        <p className="visually-hidden" role="status" aria-live="polite">
          {announcement}
        </p>
        {announcement !== "" && (
          <p className="announcement" aria-hidden="true">
            {announcement}
          </p>
        )}
        <section className="stats" aria-label="Requests by status">
          <button
            type="button"
            className={
              query.status === "all" ? "stat-card stat-card-active" : "stat-card"
            }
            aria-pressed={query.status === "all"}
            onClick={() => setQuery({ ...query, status: "all" })}
          >
            <span className="stat-value">{total}</span>
            <span className="stat-label">All requests</span>
          </button>
          {Status.all().map((status) => (
            <button
              key={status.codeText()}
              type="button"
              className={
                query.status === status.codeText()
                  ? "stat-card stat-card-active"
                  : "stat-card"
              }
              aria-pressed={query.status === status.codeText()}
              onClick={() =>
                setQuery({ ...query, status: status.codeText() })
              }
            >
              <span className="stat-value">
                {counts[status.codeText()] ?? 0}
              </span>
              <span className="stat-label">{status.label()}</span>
            </button>
          ))}
        </section>
        {showForm && (
          <CreateRequestForm
            onCreate={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        )}
        <RequestFilters
          query={query}
          resultCount={requests.length}
          onChange={setQuery}
          onClear={() => setQuery(EMPTY_QUERY)}
        />
        <div className="content-grid">
          <RequestList
            requests={requests}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onClearFilters={() => setQuery(EMPTY_QUERY)}
          />
          <RequestDetail
            key={selected?.id ?? "none"}
            request={selected}
            onStart={(id) => guard(() => service.start(id), "Work started")}
            onResolve={(id, note) =>
              guard(() => service.resolve(id, note), "Request resolved")
            }
            onClose={(id) => guard(() => service.close(id), "Request closed")}
            onReopen={(id) =>
              guard(() => service.reopen(id), "Request reopened")
            }
          />
        </div>
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <p>
            <strong>service-desk-web</strong> — a study and portfolio project
            by Adrian Felipe Albuquerque Bezerra, created in December 2026.
            No clients, no production use; the seeded requests are
            demonstration data.
          </p>
          <p>
            Built with React, TypeScript and Vite. Domain logic follows
            Domain-Driven Design and Object Calisthenics; the interface
            follows WCAG-minded practice: landmarks, visible focus, labelled
            controls and live announcements.
          </p>
        </div>
      </footer>
    </div>
  );
}

