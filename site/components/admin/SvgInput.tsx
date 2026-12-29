"use client";
import { patterns } from "@/constants/patterns";
import { keysOf } from "@/utils/object";

// A browser draws an SVG file only when it is complete and names its namespace
export function isSvg(code: string) {
  const file = new DOMParser().parseFromString(code.trim(), "image/svg+xml");
  const root = file.documentElement;

  return root.nodeName === "svg" && root.namespaceURI === "http://www.w3.org/2000/svg";
}

const tokenClass = {
  comment: "text-muted-foreground italic",
  tag: "text-primary",
  name: "text-amber-800 dark:text-amber-300",
  value: "text-emerald-800 dark:text-emerald-300",
};
const tokenKinds = keysOf(tokenClass);

function colorCode(code: string) {
  const tokens = Array.from(code.matchAll(patterns.svgToken));

  return tokens.map((token, index) => {
    const kind = tokenKinds.find((name) => token.groups?.[name]);

    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: the same token can come twice
      <span key={index} className={kind && tokenClass[kind]}>
        {token[0]}
      </span>
    );
  });
}

// The coloured copy lies under the real text field. Both need the same box, or the caret drifts away from the text.
const layer = "col-start-1 row-start-1 m-0 min-w-0 px-3 py-2.5 whitespace-pre-wrap break-all";

// The id and the state of the check come from the form
type SvgInputProps = { id?: string; value?: string; onChange?: (value: string) => void };

export const SvgInput = ({ value = "", onChange, ...control }: SvgInputProps) => (
  <>
    <div className="mb-2 flex h-32 items-center justify-center rounded-md border border-border bg-background">
      {isSvg(value) && (
        <img src={`data:image/svg+xml,${encodeURIComponent(value)}`} alt="" className="size-16 object-contain" />
      )}
    </div>
    <div className="grid max-h-96 overflow-y-auto rounded-md border border-input bg-surface font-mono text-tiny/[1.5] focus-within:border-primary hover:border-primary has-aria-invalid:border-danger">
      <pre aria-hidden className={layer}>
        {colorCode(value)}
        {"\n"}
      </pre>
      <textarea
        {...control}
        value={value}
        onChange={({ target }) => onChange?.(target.value)}
        rows={8}
        spellCheck={false}
        className={`${layer} resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none`}
      />
    </div>
  </>
);
