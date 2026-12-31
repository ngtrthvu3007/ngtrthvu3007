const letters = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
const codes = letters.flatMap((first) => letters.map((second) => first + second));

// Which time zones a country has is known to the language itself. A code of the past gives the country of today.
function listZones(code: string): [string, string][] {
  const locale = new Intl.Locale(`und-${code}`);
  const zones = locale.getTimeZones() ?? [];

  return zones.map((zone) => [zone, locale.region ?? code]);
}

const countryByZone = new Map(codes.flatMap(listZones));

// Browsers have different names for one zone, like Asia/Saigon and Asia/Ho_Chi_Minh
function findMainName(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone;
  } catch {
    return "";
  }
}

export function countryOf(timeZone: string) {
  return countryByZone.get(findMainName(timeZone)) ?? "unknown";
}
