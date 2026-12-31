import { getPresence, getWork } from "@/lib/activity";
import { getSiteData } from "@/lib/siteStore";
import type { Activity } from "@/types/activity";

export const dynamic = "force-dynamic";

// Of the presence only the state and the minutes: the hours it was worked out from stay on the server
export async function GET() {
  const { presence: isShown } = await getSiteData();
  const [presence, work] = await Promise.all([isShown ? getPresence() : undefined, getWork()]);
  const activity: Activity = { presence, work };

  return Response.json(activity, { headers: { "Cache-Control": "public, max-age=60" } });
}
