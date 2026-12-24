import { patterns } from "@/constants/patterns";
import { readObject } from "@/lib/storage";

type MediaProps = { params: Promise<{ year: string; file: string }> };

export async function GET(_request: Request, { params }: MediaProps) {
  const { year, file } = await params;
  const key = `media/${year}/${file}`;
  const picture = patterns.mediaKey.test(key) ? await readObject(key) : null;
  if (!picture?.Body) return new Response(null, { status: 404 });

  return new Response(picture.Body.transformToWebStream(), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
