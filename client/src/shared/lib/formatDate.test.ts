import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';

describe('formatDate', () => {
    it('formats an ISO timestamp using the requested locale', () => {
        expect(formatDate('2025-06-05T23:30:00.000Z', 'en-US')).toBe(
            'Jun 5, 2025',
        );
    });

    it('rejects invalid date strings', () => {
        expect(() => formatDate('not-a-date')).toThrow(RangeError);
    });
});
