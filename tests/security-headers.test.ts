import { describe, expect, it } from "vitest";
import html from "../index.html?raw";

describe("index.html security headers", () => {
  it("declares a restrictive Content-Security-Policy", () => {
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain("default-src 'self'");
    expect(html).toContain("object-src 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
  });
});
