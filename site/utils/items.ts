export const shown = <Part extends { hidden?: boolean }>(parts: Part[]) => parts.filter(({ hidden }) => !hidden);

export const moved = <Part>(items: Part[], from: number, to: number) => {
  const item = items[from];
  return item === undefined ? items : items.toSpliced(from, 1).toSpliced(to, 0, item);
};

// In the order of the ids. An id whose item was deleted is left out.
export const pickByIds = <Part extends { id: string }>(items: Part[], ids: string[]) =>
  ids.flatMap((id) => items.find((item) => item.id === id) ?? []);
