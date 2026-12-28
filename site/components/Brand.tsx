import { site } from "@/constants/site";

type BrandProps = { name?: string; ending?: string; image?: string };

export function Brand({ name = site.logo.name, ending = site.logo.ending, image }: BrandProps) {
  return (
    <span className="group relative inline-flex min-h-10 items-center ps-8 font-mono text-sm/none text-foreground">
      {image ? (
        <img src={image} width="24" height="24" alt="" className="absolute start-0 size-6 object-contain" />
      ) : (
        <svg className="absolute start-0 size-6" viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
          <rect className="fill-foreground" width="32" height="32" rx="8" />
          <path
            className="fill-background"
            d="M11.39 25.2Q11.14 25.2 11.09 25.15Q10.26 24.4 8.01 17.63Q5.76 10.85 5.76 8.32Q5.76 8.27 6.11 8.13Q7.16 7.65 8.02 7.65Q8.89 7.65 8.89 7.72Q8.99 8.95 10.38 14.2Q11.76 19.45 12.76 21.48Q12.99 21.93 13.21 21.7Q13.29 21.63 13.31 21.52Q13.99 20.25 15.25 16.34Q16.51 12.42 16.51 9.9Q16.51 9.6 15.95 9.25Q15.39 8.9 14.94 8.85Q14.91 8.8 14.91 8.57Q14.91 8.35 15.04 7.86Q15.16 7.38 15.26 7.3Q17.56 6.68 19.86 6.68Q20.24 6.72 20.24 6.77Q20.24 8.92 19.07 13.21Q17.91 17.5 16.69 20.86Q15.46 24.23 15.09 24.6Q13.99 25.2 11.39 25.2Z"
          />
          <path
            className="fill-none stroke-accent-soft stroke-3 motion-safe:group-hover:animate-caret"
            strokeLinecap="round"
            d="M21.5 23h4.5"
          />
        </svg>
      )}
      <span className="font-sans text-base/none font-semibold tracking-[-0.03em] whitespace-nowrap">
        {name}
        <span className="font-mono text-[0.875em]/none font-normal tracking-[-0.02em] text-muted-foreground max-sm:in-[header]:hidden">
          {ending}
        </span>
      </span>
    </span>
  );
}
