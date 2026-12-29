import { readCv } from "@/lib/cv";

export async function GET() {
  const cv = await readCv();

  if (!cv) return new Response(null, { status: 404 });

  return new Response(cv.bytes as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="NguyenTranTheVu_CV.pdf"',
      // A new CV has the same address
      "Cache-Control": "no-cache",
    },
  });
}
