import { useDraft } from "@/components/admin/DraftProvider";
import { adminMessages } from "@/constants/adminMessages";
import type { Item } from "@/types/item";

const { list: text } = adminMessages;

export function useCatalogs() {
  const { catalogs } = useDraft().master;

  // Nothing when its catalog was deleted
  const catalogOf = (item: Item) => {
    const catalog = catalogs.items.find(({ id }) => id === item.catalog);

    return catalog?.id;
  };

  const groupByCatalog = (items: Item[]) => {
    const itemsByCatalog = Map.groupBy(items, catalogOf);

    const groups: { id?: string; label: string; items: Item[] }[] = catalogs.items.map(({ id, label }) => ({
      id,
      label,
      items: itemsByCatalog.get(id) ?? [],
    }));

    const others = { label: text.noCatalog, items: itemsByCatalog.get(undefined) ?? [] };

    return groups.concat(others);
  };

  return { catalogOf, groupByCatalog };
}
