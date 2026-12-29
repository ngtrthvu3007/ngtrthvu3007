import { masterData } from "@/constants/masterData";
import type { Item } from "@/types/item";
import type { PickedLink } from "@/types/layout";
import type { MasterData, MasterKey } from "@/types/masterData";
import { indexById } from "./items";

export function isMasterTab(key: string): key is MasterKey {
  return key !== "images" && Object.hasOwn(masterData, key);
}

// Only the store of icons holds files. The id of a picture is its address already.
export function findImageFile(
  { icons }: MasterData,
  { file, icon, picture }: Pick<Item, "file" | "icon" | "picture">,
) {
  const iconItem = icons.items.find(({ id }) => id === icon);

  return file ?? iconItem?.file ?? picture;
}

// In the order they were picked. A link that was deleted is left out.
export function findLinks({ links }: MasterData, picked: PickedLink[]) {
  const linksById = indexById(links.items);

  return picked.flatMap(({ id, hidden }) => {
    const link = linksById.get(id);

    return link ? [{ ...link, hidden }] : [];
  });
}

export function listTools(master: MasterData) {
  return master.tools.items.map((tool) => ({
    id: tool.id,
    label: tool.label,
    icon: findImageFile(master, tool),
  }));
}
