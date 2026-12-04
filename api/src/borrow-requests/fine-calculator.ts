const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Fine = (days late, counting any started day as a full day) × daily rate.
 * Returns 0 for on-time returns. Rounded to 2 decimal places.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (ratePerDay < 0) throw new RangeError('ratePerDay cannot be negative');

  const msLate = returnDate.getTime() - dueDate.getTime();
  if (msLate <= 0) return 0;

  const daysLate = Math.ceil(msLate / MS_PER_DAY);
  return Math.round(daysLate * ratePerDay * 100) / 100;
}