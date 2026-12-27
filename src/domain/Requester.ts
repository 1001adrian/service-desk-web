import { DomainError } from "./DomainError";

export class Requester {
  private readonly name: string;
  private readonly email: string;

  private constructor(name: string, email: string) {
    this.name = name;
    this.email = email;
  }

  public static from(name: string, email: string): Requester {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (trimmedName.length < 2) {
      throw new DomainError("Requester name must have at least 2 characters.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      throw new DomainError("Requester email must be a valid email address.");
    }
    return new Requester(trimmedName, trimmedEmail);
  }

  public matches(term: string): boolean {
    const needle = term.toLowerCase();
    return (
      this.name.toLowerCase().includes(needle) ||
      this.email.includes(needle)
    );
  }

  public nameText(): string {
    return this.name;
  }

  public emailText(): string {
    return this.email;
  }
}
