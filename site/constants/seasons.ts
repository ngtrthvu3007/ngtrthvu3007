import type { Season, SeasonChoice } from "@/types/season";

// Both days are included, as month-day. A season may run past the end of the year. Between them it is everyday.
export const seasons: { id: Season; from: string; to: string }[] = [
  { id: "christmas", from: "12-10", to: "12-26" },
  { id: "newYear", from: "12-27", to: "01-07" },
];

export const activityAddress = "/api/activity/";

export const seasonChoices: string[] = ["auto", "off", "christmas", "newYear", "everyday"] satisfies SeasonChoice[];

// With a link when it is something real
export type Snippet = { title: string; lines: string[]; url?: string; label?: string };

// What is typed on the laptop, between the real commits and pull requests. At most 30 letters in a line, and 4 lines.
const snippets: Snippet[] = [
  { title: "main.go", lines: ["func main() {", "  go serve(ctx)", "  <-ctx.Done()", "}"] },
  { title: "store.go", lines: ["if err != nil {", "  return nil, err", "}"] },
  { title: "notes.ts", lines: ["type Note = {", "  slug: string;", "  tags: string[];", "};"] },
  { title: "page.tsx", lines: ["const notes = await read();", "return <List of={notes} />;"] },
  { title: "aws", lines: ["aws s3 sync out/ \\", "  s3://my-bucket --delete"] },
  { title: "aws", lines: ["aws lambda invoke \\", "  --function-name hello \\", "  out.json"] },
  { title: "aws", lines: ["aws logs tail \\", "  /aws/lambda/hello --follow"] },
];

export const seasonSnippets: Record<Season, Snippet[]> = {
  christmas: snippets.concat({ title: "snow.ts", lines: ["while (snowing) {", "  ski();", "}"] }),
  newYear: snippets.concat({ title: "year.go", lines: ["year++", "rocket.Light()"] }),
  everyday: snippets,
};

// What flies up behind the skis
export const codeBits = ["{ }", "</>", "=>", ";", "( )", "&&", "[ ]", "++"];
