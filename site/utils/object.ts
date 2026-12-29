// Object.keys and Object.fromEntries forget the names of the keys. These keep them.
export function keysOf<Key extends string>(record: Partial<Record<Key, unknown>>) {
  return Object.keys(record) as Key[];
}

export function mapValues<Key extends string, Part, Next>(
  record: Record<Key, Part>,
  change: (part: Part, key: Key) => Next,
) {
  const pairs = keysOf(record).map((key) => [key, change(record[key], key)]);

  return Object.fromEntries(pairs) as Record<Key, Next>;
}

export function toOptions<Key extends string>(labels: Record<Key, string>) {
  return keysOf(labels).map((value) => ({ value, label: labels[value] }));
}

// A value from a form or a file, when it is one of the known ones
export function pickKnown<Key extends string>(value: unknown, known: Record<Key, unknown>, otherwise: Key) {
  return keysOf(known).find((key) => key === value) ?? otherwise;
}
