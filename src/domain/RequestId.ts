import { DomainError } from "./DomainError";

export class RequestId {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static from(value: string): RequestId {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new DomainError("Request id must not be empty.");
    }
    return new RequestId(trimmed);
  }

  public static generate(): RequestId {
    const random = Math.random().toString(36).slice(2, 10);
    return new RequestId(`req-${Date.now().toString(36)}-${random}`);
  }

  public equals(other: RequestId): boolean {
    return this.value === other.toString();
  }

  public toString(): string {
    return this.value;
  }
}
