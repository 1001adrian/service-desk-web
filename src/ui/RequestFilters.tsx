import { Category } from "../domain/Category";
import { Priority } from "../domain/Priority";
import type { RequestQueryInput, SortOrder } from "../domain/RequestQuery";
import { Status } from "../domain/Status";

interface RequestFiltersProps {
  query: RequestQueryInput;
  resultCount: number;
  onChange: (query: RequestQueryInput) => void;
  onClear: () => void;
}

export function RequestFilters({
  query,
  resultCount,
  onChange,
  onClear,
}: RequestFiltersProps) {
  return (
    <section className="panel filters" aria-labelledby="filters-heading">
      <div className="panel-heading">
        <h2 id="filters-heading">Find a request</h2>
        <button type="button" className="button button-ghost" onClick={onClear}>
          Clear filters
        </button>
      </div>
      <div className="filters-grid">
        <div className="field field-search">
          <label htmlFor="filter-search">Search</label>
          <input
            id="filter-search"
            type="search"
            value={query.search}
            placeholder="Title, description, requester or id"
            aria-describedby="filter-search-hint"
            onChange={(event) =>
              onChange({ ...query, search: event.target.value })
            }
          />
          <p className="hint" id="filter-search-hint">
            Search runs as you type.
          </p>
        </div>
        <div className="field">
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={query.status}
            onChange={(event) =>
              onChange({ ...query, status: event.target.value })
            }
          >
            <option value="all">All statuses</option>
            {Status.all().map((status) => (
              <option key={status.codeText()} value={status.codeText()}>
                {status.label()}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            value={query.category}
            onChange={(event) =>
              onChange({ ...query, category: event.target.value })
            }
          >
            <option value="all">All categories</option>
            {Category.all().map((category) => (
              <option key={category.codeText()} value={category.codeText()}>
                {category.label()}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="filter-priority">Priority</label>
          <select
            id="filter-priority"
            value={query.priority}
            onChange={(event) =>
              onChange({ ...query, priority: event.target.value })
            }
          >
            <option value="all">All priorities</option>
            {Priority.all().map((priority) => (
              <option key={priority.codeText()} value={priority.codeText()}>
                {priority.label()}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="filter-sort">Sort by</label>
          <select
            id="filter-sort"
            value={query.sort}
            onChange={(event) =>
              onChange({ ...query, sort: event.target.value as SortOrder })
            }
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="priority-desc">Highest priority first</option>
            <option value="priority-asc">Lowest priority first</option>
            <option value="title-asc">Title A–Z</option>
            <option value="recently-updated">Recently updated</option>
          </select>
        </div>
      </div>
      <p className="result-count" role="status">
        {resultCount === 1
          ? "1 request found."
          : `${resultCount} requests found.`}
      </p>
    </section>
  );
}
