// Object.keys and Object.fromEntries forget the names of the keys. These keep them.
export const keysOf = <Key extends string>(record: Partial<Record<Key, unknown>>) => Object.keys(record) as Key[];

export const recordOf = <Key extends string, Part>(keys: Key[], partOf: (key: Key) => Part) =>
  Object.fromEntries(keys.map((key) => [key, partOf(key)])) as Record<Key, Part>;

export const mapValues = <Key extends string, Part, Next>(
  record: Record<Key, Part>,
  change: (part: Part, key: Key) => Next,
) => recordOf(keysOf(record), (key) => change(record[key], key));

export const optionsOf = <Key extends string>(labels: Record<Key, string>) =>
  keysOf(labels).map((value) => ({ value, label: labels[value] }));

// A value from a form or a file, when it is one of the known ones
export const oneOf = <Key extends string>(value: unknown, known: Record<Key, unknown>, otherwise: Key) =>
  keysOf(known).find((key) => key === value) ?? otherwise;
