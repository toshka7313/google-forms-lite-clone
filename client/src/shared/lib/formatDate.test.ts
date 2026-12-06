import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';

describe('formatDate', () => {
    it('formats an ISO timestamp using the requested locale', () => {
        expect(formatDate('2025-06-05T23:30:00.000Z', 'en-US')).toBe(
            'Jun 5, 2025',
        );
    });

    it('formats a date-only string without timezone shifts', () => {
        const previousTimezone = process.env.TZ;
        process.env.TZ = 'America/Los_Angeles';
        try {
            expect(formatDate('2025-06-05', 'en-US')).toBe('Jun 5, 2025');
        } finally {
            process.env.TZ = previousTimezone;
        }
    });

    it('returns invalid strings unchanged', () => {
        expect(formatDate('not-a-date')).toBe('not-a-date');
    });

    it('returns a placeholder for empty strings', () => {
        expect(formatDate('')).toBe('-');
    });
});
