import { ageFrom, todayIso } from './dates';

describe('ageFrom', () => {
  const today = new Date(2026, 11, 15); // 15 December 2026

  it('counts a birthday that has already happened this year', () => {
    expect(ageFrom('2000-03-10', today)).toBe(26);
  });

  it('does not count a birthday that is still to come', () => {
    expect(ageFrom('2000-12-20', today)).toBe(25);
  });

  it('counts the birthday on the day itself', () => {
    expect(ageFrom('2000-12-15', today)).toBe(26);
  });
});

describe('todayIso', () => {
  it('returns a YYYY-MM-DD string', () => {
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});