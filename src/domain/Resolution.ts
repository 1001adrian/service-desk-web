import { DomainError } from "./DomainError";

export class Resolution {
  private readonly note: string;
  private readonly resolvedAt: Date;

  private constructor(note: string, resolvedAt: Date) {
    this.note = note;
    this.resolvedAt = resolvedAt;
  }

  public static from(note: string, resolvedAt: Date): Resolution {
    const trimmed = note.trim();
    if (trimmed.length < 5) {
      throw new DomainError(
        "Resolution note must have at least 5 characters.",
      );
    }
    return new Resolution(trimmed, resolvedAt);
  }

  public noteText(): string {
    return this.note;
  }

  public resolvedAtIso(): string {
    return this.resolvedAt.toISOString();
  }
}
