export const ToolIcon = ({ src, alt = "" }: { src: string; alt?: string }) => (
  <img src={src} width="16" height="16" alt={alt} title={alt || undefined} fetchPriority="low" className="size-4" />
);
