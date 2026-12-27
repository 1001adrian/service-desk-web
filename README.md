# Service Desk Web — every request, visible; every step, accountable

[![CI](https://github.com/1001adrian/service-desk-web/actions/workflows/ci.yml/badge.svg)](https://github.com/1001adrian/service-desk-web/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/1001adrian/service-desk-web/actions/workflows/pages.yml/badge.svg)](https://github.com/1001adrian/service-desk-web/actions/workflows/pages.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-36%20tests%20passing-6E9F18?logo=vitest&logoColor=white)
![Accessibility](https://img.shields.io/badge/Accessibility-WCAG--minded-0B3D91)

### ▶ Live demo: **https://1001adrian.github.io/service-desk-web/**

Open it, click a request, walk it through its lifecycle, try to close it
without a resolution (the domain will refuse), then submit the empty form and
watch the accessible error summary take focus. That one-minute tour shows
exactly what this project is about: **a digital service desk where the rules
live in a tested domain model and accessibility is built in, not bolted on.**

> **About this project, honestly:** this is a study/portfolio project created
> in **December 2026** by Adrian Felipe Albuquerque Bezerra. It has no
> clients, no production users and was not developed over months. The seeded
> requests are clearly labelled demonstration data. What it demonstrates is
> real: how I structure, test and polish a small front-end application —
> drawing on my professional background with Brazilian federal digital
> services and digital accessibility correction (2016–2024), and on what I
> teach today as a web programming teacher and C# instructor.

---

## What you get

- **A triage board that reads at a glance** — status stat cards that double
  as filters, colour-coded status/priority/category badges, and request
  cards with hover lift and a clear selected state.
- **Search, filter, sort** — live text search across title, description,
  requester and id; filters by status, category and priority; six sort
  orders (newest, oldest, priority both ways, title A–Z, recently updated);
  a designed empty state with a one-click reset.
- **A guarded lifecycle, visualised** — every request moves
  `open → in progress → resolved → closed`, with a step indicator in the
  detail panel. The domain enforces the rules: you cannot resolve a request
  you have not started, you cannot close one without a resolution note, and
  a closed request cannot change state. A resolved request can be reopened,
  which clears its resolution.
- **An accessible create form** — labelled controls, hints wired with
  `aria-describedby`, `aria-invalid` on failing fields, and an error summary
  with anchor links that receives focus on submit, GOV.UK-style.
- **Persistence without a backend** — requests survive reloads via a
  `localStorage` repository behind a port interface; corrupted stored data
  degrades to an empty collection instead of crashing; one click restores
  the six demonstration requests.
- **Accessibility throughout** — skip link, landmarks
  (`header`/`main`/`footer`), visible focus everywhere, keyboard-operable
  cards and stat filters, `aria-live` announcements for every change,
  `prefers-reduced-motion` support, and a palette chosen for contrast.
- **Responsive** — two-column list/detail layout on desktop, single column
  on small screens, sticky detail panel while you scroll the list.

## Ubiquitous language

| Term | Meaning in this bounded context |
|---|---|
| **Service request** | A citizen's report or ask about a digital service; the aggregate root. |
| **Requester** | The person who opened the request (name + email). |
| **Category** | `access`, `account`, `accessibility`, `content`, `technical`, `other`. |
| **Priority** | `low`, `normal`, `high`, `urgent` — urgent means the service is unusable. |
| **Status** | `open`, `in-progress`, `resolved`, `closed`. |
| **Resolution** | The note (and timestamp) explaining how a request was resolved; required before closing. |
| **Demo data** | The six seeded requests, always prefixed with “Demo:”. |

## Architecture

Domain-Driven Design with a strict dependency direction — the domain knows
nothing about React, the browser or storage; the UI knows nothing about
business rules.

```mermaid
flowchart TD
    subgraph UI["ui/ — React components"]
        App["App<br/>composition + announcements"]
        Filters["RequestFilters"]
        List["RequestList"]
        Detail["RequestDetail<br/>lifecycle stepper"]
        Form["CreateRequestForm<br/>accessible validation"]
    end
    subgraph Application["application/ — use cases"]
        Service["ServiceDeskService<br/>create · list · start · resolve · close · reopen"]
        Port["ServiceRequestRepository<br/>(port)"]
        Seed["SeedRequests<br/>demo data"]
        Clock["Clock (port)"]
    end
    subgraph Domain["domain/ — pure TypeScript, zero dependencies"]
        Aggregate["ServiceRequest<br/>(aggregate root)"]
        Values["Value objects<br/>RequestTitle · Requester · Category<br/>Priority · Status · Resolution"]
        Query["RequestQuery<br/>search · filter · sort"]
        Collection["ServiceRequestCollection<br/>first-class collection"]
    end
    subgraph Infrastructure["infrastructure/ — adapters"]
        Local["LocalStorageServiceRequestRepository"]
        Memory["InMemoryServiceRequestRepository"]
        Mapper["ServiceRequestMapper"]
    end
    App --> Service
    Filters --> App
    List --> App
    Detail --> App
    Form --> App
    Service --> Port
    Service --> Aggregate
    Service --> Query
    Service --> Seed
    Service --> Clock
    Aggregate --> Values
    Collection --> Query
    Local -. implements .-> Port
    Memory -. implements .-> Port
    Local --> Mapper
    Mapper --> Aggregate
```

```
src/
  domain/          ServiceRequest aggregate, value objects, RequestQuery,
                   ServiceRequestCollection, DomainError — no framework code
  application/     ServiceDeskService, repository + clock ports, demo seed
  infrastructure/  localStorage and in-memory repository adapters, mapper
  ui/              React components and the design system in styles.css
tests/             domain, application/infrastructure and component tests
```

### Object Calisthenics, adapted to TypeScript

The code follows Jeff Bay's nine rules as far as an idiomatic React +
TypeScript codebase allows, and documents where it deliberately relaxes them:

- **One level of indentation per method** — guard clauses and small extracted
  methods; the few two-level spots are JSX structure, not logic.
- **No `else`** — the codebase contains no `else` at all; early returns and
  ternaries carry the branching.
- **Wrap all primitives** — in the domain, a title is a `RequestTitle`, an
  email lives inside a `Requester`, a status is a `Status`. Validation
  happens once, at construction, so an invalid request cannot exist.
- **First-class collections** — `ServiceRequestCollection` owns querying,
  counting and lookup; raw arrays do not leak out of the domain.
- **One dot per line** — respected in domain/application code; relaxed in
  React event handlers and test assertions, where chaining is idiomatic.
- **No abbreviations** — names say what they mean (`resolutionNote`, not
  `resNote`).
- **Small classes** — each value object is a few dozen lines; the aggregate
  is the largest domain class and still fits on one screen.
- **At most two instance variables** — value objects comply. **Relaxed** for
  the `ServiceRequest` aggregate, which holds its state in a single
  `state` object (one field) whose shape is explicit, and for React
  components, which use hooks instead of instance variables.
- **No getters/setters (tell, don't ask)** — callers tell a request to
  `start()`, `resolve(note)` or `close()`; the aggregate guards its own
  invariants. **Relaxed at the boundary:** `snapshot()` returns a plain DTO
  for rendering and persistence, because React and JSON need data, not
  behaviour. Nothing outside the domain mutates a request.

All code is written **without comments** — naming and structure carry the
meaning; this README carries the decisions.

## Run it

```bash
npm install
npm run dev        # local development server
npm test           # Vitest: domain + application + component tests
npm run build      # type-check (tsc) + production build into dist/
npm run preview    # preview the production build
```

Requires Node.js 22+ (CI uses Node 22; developed on Node 24).

## Tests

**36 tests, all passing**, in three layers that mirror the architecture:

- `tests/domain.test.ts` (21) — value-object validation, every legal and
  illegal lifecycle transition (including “cannot close without a
  resolution”), search/filter/sort semantics, status counting.
- `tests/application.test.ts` (9) — seeding once, creation through domain
  rules, transitions persisted through the repository port, `localStorage`
  round-trip, corrupted-storage tolerance.
- `tests/app.test.tsx` (6) — Testing Library + user-event: landmarks and
  skip link, live search, empty state, the full lifecycle through the UI,
  accessible form validation (error summary receives focus), stat-card
  filtering.

CI runs the same suite plus a production build on every push; the demo above
is deployed to GitHub Pages by GitHub Actions after tests pass.

## Limitations, stated plainly

- **No backend.** Persistence is `localStorage` in one browser; there is no
  authentication, no multi-user sync and no real notification to requesters.
- **Demo data only.** The six seeded requests are invented examples labelled
  “Demo:”; nothing here served a real citizen.
- **Single-page, single-context.** Routing, assignment to agents, SLAs,
  attachments and audit history are out of scope for this study project —
  the repository port and aggregate are where they would attach.
- The bundle is a standard Vite build; no code-splitting was needed at this
  size.

## Author

**Adrian Felipe Albuquerque Bezerra** — web programming teacher and C#
instructor in Brasília, Brazil; previously worked with Brazilian federal
digital services, CMS/content management and digital accessibility
correction. More projects at
[github.com/1001adrian](https://github.com/1001adrian).
