export const patterns = {
  whitespace: /\s+/g,
  lineBreak: /\r?\n/,
  email: /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/,
  webLink: /https?:\/\/|www\./gi,
  placeholder: /\{(\w+)\}/g,
  iconNameSeparator: /[ ./]/g,
  svgOrTag: /<svg[\s\S]*?<\/svg>|<[^>]+>/g,
  noteFile: /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/,
};
