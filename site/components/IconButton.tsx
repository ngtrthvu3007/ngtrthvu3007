const sparkles = "M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM19 3v4M17 5h4M18.5 17v3M17 18.5h3";

const icons = {
  effects: sparkles,
  effectsOff: `${sparkles}M3 3l18 18`,
  close: "M6 6l12 12M18 6L6 18",
  character: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-7 8-7s8 3 8 7",
};

type IconButtonProps = { icon: keyof typeof icons; label: string; onClick: () => void; hasText?: boolean };

// The label is always there: next to the icon, or as its title
export function IconButton({ icon, label, onClick, hasText }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={hasText ? undefined : label}
      title={hasText ? undefined : label}
      className="flex h-8 min-w-8 cursor-pointer items-center justify-center gap-2 rounded-md px-1.5 font-mono text-muted-foreground text-tiny transition-colors hover:bg-foreground/10 hover:text-foreground">
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true">
        <path d={icons[icon]} />
      </svg>
      {hasText && label}
    </button>
  );
}
