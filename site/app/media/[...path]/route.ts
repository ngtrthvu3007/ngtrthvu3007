import { readMedia } from "@/lib/media";

// The uploaded pictures. The files in public/media come first and never reach this.
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const image = await readMedia(`/media/${path.join("/")}`);
  if (!image) return new Response(null, { status: 404 });
  return new Response(image.bytes as BodyInit, {
    headers: {
      "Content-Type": image.type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
