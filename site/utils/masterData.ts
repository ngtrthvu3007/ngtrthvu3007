import { masterData } from "@/constants/masterData";
import type { Item } from "@/types/item";
import type { PickedLink } from "@/types/layout";
import type { MasterData, MasterKey } from "@/types/masterData";

export const isMasterTab = (key: string): key is MasterKey => key !== "images" && Object.hasOwn(masterData, key);

// Only the store of icons holds files. The id of a picture is its address already.
export const fileIn = ({ icons }: MasterData, { file, icon, picture }: Pick<Item, "file" | "icon" | "picture">) =>
  file ?? icons.items.find(({ id }) => id === icon)?.file ?? picture;

export const linksIn = ({ links }: MasterData, picked: PickedLink[]) =>
  picked.flatMap(({ id, hidden }) => links.items.filter((link) => link.id === id).map((link) => ({ ...link, hidden })));

export const toolsOf = (master: MasterData) =>
  master.tools.items.map((tool) => ({ id: tool.id, label: tool.label, icon: fileIn(master, tool) }));
