import { DomainError } from "./DomainError";

export class RequestTitle {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static from(value: string): RequestTitle {
    const trimmed = value.trim();
    if (trimmed.length < 5) {
      throw new DomainError("Title must have at least 5 characters.");
    }
    if (trimmed.length > 120) {
      throw new DomainError("Title must have at most 120 characters.");
    }
    return new RequestTitle(trimmed);
  }

  public contains(term: string): boolean {
    return this.value.toLowerCase().includes(term.toLowerCase());
  }

  public compareTo(other: RequestTitle): number {
    return this.value.localeCompare(other.toString());
  }

  public toString(): string {
    return this.value;
  }
}
