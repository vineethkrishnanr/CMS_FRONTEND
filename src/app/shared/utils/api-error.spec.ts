import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage, fieldErrors } from './api-error';

const failure = (status: number, error: unknown) => new HttpErrorResponse({ status, error });

describe('errorMessage', () => {
  it('explains that the server cannot be reached', () => {
    expect(errorMessage(failure(0, null))).toContain("Can't reach the server");
  });

  it('uses the detail sent by Django', () => {
    expect(errorMessage(failure(404, { detail: 'Not found.' }))).toBe('Not found.');
  });

  it('uses a plain list of messages (a business rule)', () => {
    const err = failure(400, ['The services bill for this appointment already exists.']);

    expect(errorMessage(err)).toBe('The services bill for this appointment already exists.');
  });

  it('falls back to a friendly sentence', () => {
    expect(errorMessage(failure(500, '<html>oops</html>'))).toBe('Something went wrong. Please try again.');
    expect(errorMessage(failure(403, {}))).toBe('You do not have permission to do this.');
  });
});

describe('fieldErrors', () => {
  it('maps each field to its first message', () => {
    const err = failure(400, { email: ['Already exists.'], phone: 'Too long.' });

    expect(fieldErrors(err)).toEqual({ email: 'Already exists.', phone: 'Too long.' });
  });

  it('ignores a plain list and other statuses', () => {
    expect(fieldErrors(failure(400, ['Some rule.']))).toEqual({});
    expect(fieldErrors(failure(500, { email: ['x'] }))).toEqual({});
  });
});