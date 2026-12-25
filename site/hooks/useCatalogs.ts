import { useMasterData } from "@/components/admin/MasterDataProvider";
import { adminMessages } from "@/lib/adminMessages";
import type { Item } from "./useItemList";

// A topic belongs to one catalog. A note belongs to the catalog of its topics, so it is never stored twice.
export function useCatalogs() {
  const { catalogs, topics } = useMasterData().master;

  const catalogOf = (item: Item) => {
    const wanted = item.catalog ?? topics.items.find(({ id }) => item.topics?.includes(id))?.catalog;
    return catalogs.items.find(({ id }) => id === wanted)?.id;
  };
  const byCatalog = (items: Item[]) =>
    [...catalogs.items, { id: undefined, label: adminMessages.list.noCatalog }].map(({ id, label }) => ({
      id,
      label,
      items: items.filter((item) => catalogOf(item) === id),
    }));

  return { catalogOf, byCatalog };
}
