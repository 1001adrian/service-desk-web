import { DomainError } from "./DomainError";

export type CategoryCode =
  | "access"
  | "account"
  | "accessibility"
  | "content"
  | "technical"
  | "other";

const LABELS: Record<CategoryCode, string> = {
  access: "Access",
  account: "Account",
  accessibility: "Accessibility",
  content: "Content",
  technical: "Technical issue",
  other: "Other",
};

export class Category {
  private readonly code: CategoryCode;

  private constructor(code: CategoryCode) {
    this.code = code;
  }

  public static from(code: string): Category {
    if (!(code in LABELS)) {
      throw new DomainError(`Unknown category: ${code}.`);
    }
    return new Category(code as CategoryCode);
  }

  public static all(): Category[] {
    return (Object.keys(LABELS) as CategoryCode[]).map(
      (code) => new Category(code),
    );
  }

  public equals(other: Category): boolean {
    return this.code === other.codeText();
  }

  public codeText(): CategoryCode {
    return this.code;
  }

  public label(): string {
    return LABELS[this.code];
  }
}
