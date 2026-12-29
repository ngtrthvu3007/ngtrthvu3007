import slugify from "@sindresorhus/slugify";

// Without this option, "iPhone" becomes i-phone
export const slugOf = (text: string) => slugify(text, { decamelize: false });
