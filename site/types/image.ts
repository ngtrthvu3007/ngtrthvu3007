export type ImageUse = { name: string; href?: string };
export type FoundImage = ImageUse & { path: string };

export type DrawnFile = { width: number; height: number; type: string; quality?: number };
