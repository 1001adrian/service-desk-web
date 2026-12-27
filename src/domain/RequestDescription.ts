import { DomainError } from "./DomainError";

export class RequestDescription {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static from(value: string): RequestDescription {
    const trimmed = value.trim();
    if (trimmed.length < 10) {
      throw new DomainError("Description must have at least 10 characters.");
    }
    if (trimmed.length > 2000) {
      throw new DomainError("Description must have at most 2000 characters.");
    }
    return new RequestDescription(trimmed);
  }

  public contains(term: string): boolean {
    return this.value.toLowerCase().includes(term.toLowerCase());
  }

  public toString(): string {
    return this.value;
  }
}
