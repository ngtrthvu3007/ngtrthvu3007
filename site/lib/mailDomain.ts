import { Resolver } from "node:dns/promises";
import { domainToASCII } from "node:url";

const resolver = new Resolver({ timeout: 2000, tries: 1 });
const noMailCodes = ["ENOTFOUND", "ENODATA", "EBADNAME"];

export async function canReceiveMail(email: string) {
  try {
    const servers = await resolver.resolveMx(domainToASCII(email.slice(email.lastIndexOf("@") + 1)));
    return servers.some((server) => server.exchange);
  } catch (error) {
    return !noMailCodes.includes((error as NodeJS.ErrnoException).code ?? "");
  }
}
