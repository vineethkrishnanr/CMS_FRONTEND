/** Today as YYYY-MM-DD in the user's own time zone (what <input type="date"> uses) */
export function todayIso(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/** Age in whole years from a YYYY-MM-DD date of birth */
export function ageFrom(dob: string, today: Date = new Date()): number {
  const [year, month, day] = dob.split('-').map(Number);

  let age = today.getFullYear() - year;
  const hadBirthday =
    today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);

  return hadBirthday ? age : age - 1;
}