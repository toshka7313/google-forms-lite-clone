export function formatDate(value: string, locale = 'en-US'): string {
    if (value.trim().length === 0) {
        return '-';
    }

    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    let date: Date;
    if (dateOnlyMatch !== null) {
        const year = Number(dateOnlyMatch[1]);
        const month = Number(dateOnlyMatch[2]);
        const day = Number(dateOnlyMatch[3]);
        date = new Date(Date.UTC(year, month - 1, day));

        if (
            date.getUTCFullYear() !== year ||
            date.getUTCMonth() !== month - 1 ||
            date.getUTCDate() !== day
        ) {
            return value;
        }
    } else {
        date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return value;
        }
    }

    return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeZone: 'UTC',
    }).format(date);
}
