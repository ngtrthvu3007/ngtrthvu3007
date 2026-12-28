export const isText = (value: unknown): value is string => typeof value === "string";

export const isFilled = (value: unknown): value is string => isText(value) && value.trim() !== "";

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const areTexts = (value: unknown): value is string[] => Array.isArray(value) && value.every(isText);

export const areItems = (value: unknown): value is Record<string, unknown>[] =>
  Array.isArray(value) && value.every((item) => isRecord(item) && isText(item.id));
