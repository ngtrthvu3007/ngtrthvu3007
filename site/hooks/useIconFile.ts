import { useMasterData } from "@/components/admin/MasterDataProvider";
import type { Item } from "./useItemList";

// Only the icon store holds files. Every other item points at one of its icons by id.
export function useIconFile() {
  const { icons } = useMasterData().master;
  return ({ file, icon }: Item) => file ?? icons.items.find(({ id }) => id === icon)?.file;
}
