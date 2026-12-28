import { useDraft } from "@/components/admin/DraftProvider";
import { adminMessages } from "@/constants/adminMessages";
import type { Item } from "@/types/item";

export function useCatalogs() {
  const { catalogs } = useDraft().master;

  const catalogOf = (item: Item) => catalogs.items.find(({ id }) => id === item.catalog)?.id;
  const byCatalog = (items: Item[]) =>
    [...catalogs.items, { id: undefined, label: adminMessages.list.noCatalog }].map(({ id, label }) => ({
      id,
      label,
      items: items.filter((item) => catalogOf(item) === id),
    }));

  return { catalogOf, byCatalog };
}
