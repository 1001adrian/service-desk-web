import { DomainError } from "./DomainError";

export type PriorityCode = "low" | "normal" | "high" | "urgent";

const WEIGHTS: Record<PriorityCode, number> = {
  low: 1,
  normal: 2,
  high: 3,
  urgent: 4,
};

const LABELS: Record<PriorityCode, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export class Priority {
  private readonly code: PriorityCode;

  private constructor(code: PriorityCode) {
    this.code = code;
  }

  public static from(code: string): Priority {
    if (!(code in WEIGHTS)) {
      throw new DomainError(`Unknown priority: ${code}.`);
    }
    return new Priority(code as PriorityCode);
  }

  public static all(): Priority[] {
    return (Object.keys(WEIGHTS) as PriorityCode[]).map(
      (code) => new Priority(code),
    );
  }

  public equals(other: Priority): boolean {
    return this.code === other.codeText();
  }

  public compareTo(other: Priority): number {
    return WEIGHTS[this.code] - WEIGHTS[other.codeText()];
  }

  public codeText(): PriorityCode {
    return this.code;
  }

  public label(): string {
    return LABELS[this.code];
  }
}
