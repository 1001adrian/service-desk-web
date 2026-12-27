import { DomainError } from "./DomainError";

export type StatusCode = "open" | "in-progress" | "resolved" | "closed";

const LABELS: Record<StatusCode, string> = {
  open: "Open",
  "in-progress": "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

export class Status {
  private readonly code: StatusCode;

  private constructor(code: StatusCode) {
    this.code = code;
  }

  public static open(): Status {
    return new Status("open");
  }

  public static from(code: string): Status {
    if (!(code in LABELS)) {
      throw new DomainError(`Unknown status: ${code}.`);
    }
    return new Status(code as StatusCode);
  }

  public static all(): Status[] {
    return (Object.keys(LABELS) as StatusCode[]).map(
      (code) => new Status(code),
    );
  }

  public equals(other: Status): boolean {
    return this.code === other.codeText();
  }

  public isOpen(): boolean {
    return this.code === "open";
  }

  public isInProgress(): boolean {
    return this.code === "in-progress";
  }

  public isResolved(): boolean {
    return this.code === "resolved";
  }

  public isClosed(): boolean {
    return this.code === "closed";
  }

  public codeText(): StatusCode {
    return this.code;
  }

  public label(): string {
    return LABELS[this.code];
  }
}
