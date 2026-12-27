import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CreateRequestInput } from "../application/ServiceDeskService";
import { Category } from "../domain/Category";
import { Priority } from "../domain/Priority";

interface CreateRequestFormProps {
  onCreate: (input: CreateRequestInput) => string | null;
  onCancel: () => void;
}

type FieldName =
  | "title"
  | "description"
  | "requesterName"
  | "requesterEmail"
  | "category"
  | "priority";

const FIELD_LABELS: Record<FieldName, string> = {
  title: "Title",
  description: "Description",
  requesterName: "Your name",
  requesterEmail: "Your email",
  category: "Category",
  priority: "Priority",
};

function validate(input: CreateRequestInput): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  if (input.title.trim().length < 5) {
    errors.title = "Enter a title with at least 5 characters.";
  }
  if (input.description.trim().length < 10) {
    errors.description =
      "Describe the problem in at least 10 characters so the team can act on it.";
  }
  if (input.requesterName.trim().length < 2) {
    errors.requesterName = "Enter your name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.requesterEmail.trim())) {
    errors.requesterEmail = "Enter a valid email address, for example name@example.org.";
  }
  return errors;
}

export function CreateRequestForm({
  onCreate,
  onCancel,
}: CreateRequestFormProps) {
  const [input, setInput] = useState<CreateRequestInput>({
    title: "",
    description: "",
    requesterName: "",
    requesterEmail: "",
    category: "access",
    priority: "normal",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const errorEntries = Object.entries(errors) as [FieldName, string][];

  useEffect(() => {
    if (errorEntries.length > 0 || formError !== null) {
      summaryRef.current?.focus();
    }
  }, [errors, formError]);

  function update(field: FieldName, value: string) {
    setInput((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validate(input);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) {
      return;
    }
    const failure = onCreate(input);
    if (failure !== null) {
      setFormError(failure);
    }
  }

  function describedBy(field: FieldName, hintId: string): string {
    return errors[field] ? `${hintId} error-${field}` : hintId;
  }

  return (
    <section className="panel create-panel" aria-labelledby="create-heading">
      <div className="panel-heading">
        <div>
          <h2 id="create-heading">New service request</h2>
          <p className="panel-subtitle">
            Fields marked with * are required. Your request is stored only in
            this browser.
          </p>
        </div>
      </div>
      {(errorEntries.length > 0 || formError !== null) && (
        <div
          className="error-summary"
          role="alert"
          tabIndex={-1}
          ref={summaryRef}
        >
          <h3>There is a problem</h3>
          {formError !== null && <p>{formError}</p>}
          {errorEntries.length > 0 && (
            <ul>
              {errorEntries.map(([field, message]) => (
                <li key={field}>
                  <a href={`#create-${field}`}>{message}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="create-title">Title *</label>
          <input
            id="create-title"
            type="text"
            value={input.title}
            aria-required="true"
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={describedBy("title", "hint-title")}
            onChange={(event) => update("title", event.target.value)}
          />
          <p className="hint" id="hint-title">
            A short summary, at least 5 characters.
          </p>
          {errors.title && (
            <p className="field-error" id="error-title">
              {errors.title}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor="create-description">Description *</label>
          <textarea
            id="create-description"
            rows={5}
            value={input.description}
            aria-required="true"
            aria-invalid={errors.description ? "true" : undefined}
            aria-describedby={describedBy("description", "hint-description")}
            onChange={(event) => update("description", event.target.value)}
          />
          <p className="hint" id="hint-description">
            What happened, what you expected, and any steps to reproduce it.
          </p>
          {errors.description && (
            <p className="field-error" id="error-description">
              {errors.description}
            </p>
          )}
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="create-requesterName">Your name *</label>
            <input
              id="create-requesterName"
              type="text"
              autoComplete="name"
              value={input.requesterName}
              aria-required="true"
              aria-invalid={errors.requesterName ? "true" : undefined}
              aria-describedby={describedBy("requesterName", "hint-name")}
              onChange={(event) => update("requesterName", event.target.value)}
            />
            <p className="hint" id="hint-name">
              How the team should address you.
            </p>
            {errors.requesterName && (
              <p className="field-error" id="error-requesterName">
                {errors.requesterName}
              </p>
            )}
          </div>
          <div className="field">
            <label htmlFor="create-requesterEmail">Your email *</label>
            <input
              id="create-requesterEmail"
              type="email"
              autoComplete="email"
              value={input.requesterEmail}
              aria-required="true"
              aria-invalid={errors.requesterEmail ? "true" : undefined}
              aria-describedby={describedBy("requesterEmail", "hint-email")}
              onChange={(event) =>
                update("requesterEmail", event.target.value)
              }
            />
            <p className="hint" id="hint-email">
              Used only to label the request in this demo.
            </p>
            {errors.requesterEmail && (
              <p className="field-error" id="error-requesterEmail">
                {errors.requesterEmail}
              </p>
            )}
          </div>
          <div className="field">
            <label htmlFor="create-category">{FIELD_LABELS.category} *</label>
            <select
              id="create-category"
              value={input.category}
              aria-required="true"
              aria-describedby="hint-category"
              onChange={(event) => update("category", event.target.value)}
            >
              {Category.all().map((category) => (
                <option key={category.codeText()} value={category.codeText()}>
                  {category.label()}
                </option>
              ))}
            </select>
            <p className="hint" id="hint-category">
              Pick the closest match.
            </p>
          </div>
          <div className="field">
            <label htmlFor="create-priority">{FIELD_LABELS.priority} *</label>
            <select
              id="create-priority"
              value={input.priority}
              aria-required="true"
              aria-describedby="hint-priority"
              onChange={(event) => update("priority", event.target.value)}
            >
              {Priority.all().map((priority) => (
                <option key={priority.codeText()} value={priority.codeText()}>
                  {priority.label()}
                </option>
              ))}
            </select>
            <p className="hint" id="hint-priority">
              Urgent means the service is unusable for you.
            </p>
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="button button-primary">
            Submit request
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
