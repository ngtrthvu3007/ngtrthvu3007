import type { imageTypes } from "@/constants/images";

export type ImageType = keyof typeof imageTypes;
// A part of the site and the addresses of the images it shows
export type ImagePlace = { name: string; href?: string; images: string[] };
