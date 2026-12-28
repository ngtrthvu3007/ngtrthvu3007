// Lets node read "@/folder/file" and "./file" as the site does. npm loads this before each check.
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) return next(new URL(`${specifier.slice(2)}.ts`, root).href, context);
    const isOurs = /^\.\.?\/[^.]*$/.test(specifier) && context.parentURL?.endsWith(".ts");
    return next(isOurs && !context.parentURL.includes("/node_modules/") ? `${specifier}.ts` : specifier, context);
  },
});
