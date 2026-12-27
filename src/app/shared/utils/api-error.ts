import { HttpErrorResponse } from '@angular/common/http';

// Django sends a message as text or as a list of texts: take the first one
function firstMessage(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && value.length) return String(value[0]);
  return null;
}

/** Field errors from Django, e.g. { email: ["Already exists."] } -> { email: "Already exists." } */
export function fieldErrors(err: HttpErrorResponse): Record<string, string> {
  const body = err.error;
  const result: Record<string, string> = {};

  if (err.status !== 400 || typeof body !== 'object' || body === null || Array.isArray(body)) {
    return result;
  }
  for (const [field, messages] of Object.entries(body)) {
    const message = firstMessage(messages);
    if (message) result[field] = message;
  }
  return result;
}

/** One readable sentence for any failed request */
export function errorMessage(err: HttpErrorResponse): string {
  if (err.status === 0) return "Can't reach the server. Check that Django is running.";

  if (typeof err.error === 'string' && err.error.trim()) return err.error;

  // Django sends { detail: "..." }, or a plain list ["..."] for a business rule
  const message = firstMessage(err.error?.detail) ?? (Array.isArray(err.error) ? firstMessage(err.error) : null);
  if (message) return message;

  if (typeof err.error === 'object' && err.error !== null && !Array.isArray(err.error)) {
    for (const messages of Object.values(err.error)) {
      const fieldMessage = firstMessage(messages);
      if (fieldMessage) return fieldMessage;
    }
  }

  if (err.status === 403) return 'You do not have permission to do this.';
  return 'Something went wrong. Please try again.';
}