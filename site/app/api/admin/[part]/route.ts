import { adminParts } from "@/lib/adminData";
import { isAdmin } from "@/lib/auth";

export async function GET(_request: Request, { params }: { params: Promise<{ part: string }> }) {
  if (!(await isAdmin())) return new Response(null, { status: 401 });

  const { part } = await params;
  const read = adminParts.get(part);

  if (!read) return new Response(null, { status: 404 });

  return Response.json(await read());
}
