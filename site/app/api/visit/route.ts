import { saveVisit } from "@/lib/stats";
import { readVisit } from "@/utils/visit";

export async function POST(request: Request) {
  const sender = request.headers.get("sec-fetch-site") ?? "same-origin";

  if (sender !== "same-origin") return new Response(null, { status: 403 });

  const input: unknown = await request.json().catch(() => null);
  const visit = readVisit(input);

  if (!visit) return new Response(null, { status: 400 });

  try {
    await saveVisit(visit);
  } catch (error) {
    console.error("A visit was not counted", error instanceof Error ? error.name : "unknown error");
  }

  return new Response(null, { status: 204 });
}
