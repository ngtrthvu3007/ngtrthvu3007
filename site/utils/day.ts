// A day as it is saved: 2026-12-28
export const dayOf = (date: Date) => date.toISOString().slice(0, 10);

export const isDay = (value: string) => !Number.isNaN(Date.parse(value)) && dayOf(new Date(value)) === value;
