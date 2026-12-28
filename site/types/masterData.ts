import type { masterData } from "@/constants/masterData";
import type { Detail, Item } from "./item";

export type MasterType = {
  label: string;
  detail?: Detail;
  icon?: boolean;
  picture?: boolean;
  short?: boolean;
  external?: boolean;
  version?: boolean;
  extensions?: boolean;
  catalog?: boolean;
  items: Item[];
};

export type MasterKey = keyof typeof masterData;
export type MasterData = Record<MasterKey, MasterType>;
