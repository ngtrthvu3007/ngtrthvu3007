import { CopyText } from "./CopyText";

export function CodeBlock({ code }: { code: string }) {
  return (
    <div className="mt-6 flex items-start justify-between gap-4 rounded-md bg-surface px-4 py-3">
      <pre className="overflow-x-auto font-mono text-sm/[1.7]">{code}</pre>
      <CopyText text={code} className="flex-none" />
    </div>
  );
}
