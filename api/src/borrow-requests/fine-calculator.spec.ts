import { calculateFine } from './fine-calculator';

const RATE = 0.5;
const due = new Date('2026-12-01T12:00:00Z');

describe('calculateFine', () => {
  it('is 0 when returned before the due date', () => {
    expect(calculateFine(due, new Date('2026-11-28T09:00:00Z'), RATE)).toBe(0);
  });

  it('is 0 when returned exactly at the due time', () => {
    expect(calculateFine(due, due, RATE)).toBe(0);
  });

  it('charges one full day for anything up to 24 hours late', () => {
    expect(calculateFine(due, new Date('2026-12-01T13:00:00Z'), RATE)).toBe(0.5);
  });

  it('charges 3 days for exactly 3 days late', () => {
    expect(calculateFine(due, new Date('2026-12-04T12:00:00Z'), RATE)).toBe(1.5);
  });

  it('counts a started day as a full day', () => {
    expect(calculateFine(due, new Date('2026-12-04T12:01:00Z'), RATE)).toBe(2);
  });

  it('rounds to 2 decimals', () => {
    expect(calculateFine(due, new Date('2026-12-02T12:00:00Z'), 0.333)).toBe(0.33);
  });

  it('rejects a negative rate', () => {
    expect(() => calculateFine(due, due, -1)).toThrow(RangeError);
  });
});