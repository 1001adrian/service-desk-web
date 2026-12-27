import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../src/ui/App";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders landmarks, a skip link and the seeded demo requests", () => {
    render(<App />);
    expect(
      screen.getByRole("link", { name: "Skip to main content" }),
    ).toHaveAttribute("href", "#main");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByText("6 requests found.")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /PDF form is not readable by a screen reader/,
      }),
    ).toBeInTheDocument();
  });

  it("filters the list by search text", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Search"), "screen reader");
    expect(screen.getByText("1 request found.")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /outdated deadline/ }),
    ).not.toBeInTheDocument();
  });

  it("shows an empty state and clears filters from it", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Search"), "no-such-request-xyz");
    expect(
      screen.getByRole("heading", {
        name: "No requests match these filters",
      }),
    ).toBeInTheDocument();
    const clearButtons = screen.getAllByRole("button", {
      name: "Clear filters",
    });
    await user.click(clearButtons[clearButtons.length - 1]);
    expect(screen.getByText("6 requests found.")).toBeInTheDocument();
  });

  it("opens the detail view and walks the lifecycle", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", {
        name: /PDF form is not readable by a screen reader/,
      }),
    );
    const detail = screen.getByRole("region", {
      name: /PDF form is not readable/,
    });
    await user.click(
      within(detail).getByRole("button", { name: "Start working on it" }),
    );
    expect(
      within(detail).getByLabelText("Resolution note *"),
    ).toBeInTheDocument();
    await user.type(
      within(detail).getByLabelText("Resolution note *"),
      "Tagged PDF published and verified with a screen reader.",
    );
    await user.click(
      within(detail).getByRole("button", { name: "Resolve request" }),
    );
    expect(
      within(detail).getByRole("button", { name: "Close request" }),
    ).toBeInTheDocument();
    await user.click(
      within(detail).getByRole("button", { name: "Close request" }),
    );
    expect(
      within(detail).getByText(/This request is closed/),
    ).toBeInTheDocument();
  });

  it("validates the create form accessibly and creates a request", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: "New service request" }),
    );
    await user.click(screen.getByRole("button", { name: "Submit request" }));
    const summary = screen.getByRole("alert");
    expect(summary).toHaveTextContent("There is a problem");
    expect(summary).toHaveFocus();
    expect(screen.getByLabelText("Title *")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await user.type(
      screen.getByLabelText("Title *"),
      "Focus order jumps in the form",
    );
    await user.type(
      screen.getByLabelText("Description *"),
      "Tab moves from the first field to the footer, skipping the rest.",
    );
    await user.type(screen.getByLabelText("Your name *"), "Test Person");
    await user.type(
      screen.getByLabelText("Your email *"),
      "test@example.org",
    );
    await user.selectOptions(
      screen.getByLabelText("Category *"),
      "accessibility",
    );
    await user.click(screen.getByRole("button", { name: "Submit request" }));
    expect(screen.getByText("7 requests found.")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Focus order jumps in the form/ }),
    ).toBeInTheDocument();
  });

  it("filters by status from the stat cards", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /In progress/ }));
    expect(screen.getByText("2 requests found.")).toBeInTheDocument();
  });
});
