import { Resolver } from "node:dns/promises";
import { domainToASCII } from "node:url";

const resolver = new Resolver({ timeout: 2000, tries: 1 });
const noMailCodes = ["ENOTFOUND", "ENODATA", "EBADNAME"];

function findDomain(email: string) {
  const start = email.lastIndexOf("@") + 1;

  return domainToASCII(email.slice(start));
}

export async function canReceiveMail(email: string) {
  try {
    const servers = await resolver.resolveMx(findDomain(email));

    return servers.some((server) => server.exchange);
  } catch (error) {
    const { code = "" } = error as NodeJS.ErrnoException;

    // A question without an answer says nothing about the address
    return !noMailCodes.includes(code);
  }
}
