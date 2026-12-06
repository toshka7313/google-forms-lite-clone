export function formatDate(value: string, locale = 'en-US'): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new RangeError(`Cannot format invalid date: ${value}`);
    }

    return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeZone: 'UTC',
    }).format(date);
}
