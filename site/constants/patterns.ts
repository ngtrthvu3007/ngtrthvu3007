export const patterns = {
  whitespace: /\s+/g,
  lineBreak: /\r?\n/,
  email: /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/,
  webLink: /https?:\/\/|www\./gi,
  placeholder: /\{(\w+)\}/g,
  link: /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)\S*$/,
  extension: /^\.[a-z0-9]+$/,
  capital: /[A-Z]/g,
  accent: /\p{M}/gu,
  notInFileName: /[^a-z0-9.]+/g,
  imageFile: /\.(jpe?g|png|webp)$/,
  imageInText: /\/(?:img|media)\/[\w./-]+\.(?:jpe?g|png|webp)/g,
  leadingDots: /^\.*/,
  svgToken:
    /(?<comment><!--[\s\S]*?-->)|(?<text>(?<=>)[^<]+)|(?<tag><[/?]?[\w:.-]*|[/?]?>)|(?<value>"[^"]*"?|'[^']*'?)|(?<name>[\w:-]+(?==))|[\s\S]/g,
  svgOrTag: /<svg[\s\S]*?<\/svg>|<[^>]+>/g,
  noteFile: /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/,
};
