"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { portraitImage, portraitPreview } from "@/constants/images";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";

const ProfileModal = dynamic(() => import("./ProfileModal").then((module) => module.ProfileModal), { ssr: false });

const { intro, profile } = messages;

const card =
  "group/card absolute inset-0 size-full overflow-hidden rounded-2xl bg-surface bg-cover ring-2 ring-background transition-transform duration-500 ease-(--fuse-easing) active:scale-95 motion-reduce:transition-none";

const badge =
  "absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded-md bg-background text-foreground transition-colors group-hover/card:bg-foreground group-hover/card:text-background group-focus-visible/card:bg-foreground group-focus-visible/card:text-background";

export function AvatarCard() {
  // Undefined until the first click, so that nobody loads the modal without opening it
  const [open, setOpen] = useState<boolean>();

  return (
    <div className="group relative size-24 flex-none transition-[margin] duration-500 ease-(--fuse-easing) hover:mr-14 has-focus-visible:mr-14 motion-safe:animate-rise motion-reduce:transition-none [animation-delay:0.1s]">
      <a
        href={site.github}
        target="_blank"
        rel="noopener"
        className={`${card} translate-x-1.5 rotate-6 group-hover:translate-x-16 group-hover:rotate-10 group-has-focus-visible:translate-x-16 group-has-focus-visible:rotate-10`}>
        <img
          src={site.githubAvatar}
          fetchPriority="low"
          width="192"
          height="192"
          alt={intro.githubAlt}
          className="size-full object-cover"
        />
        <span className={badge}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        </span>
      </a>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={profile.open}
        title={profile.open}
        style={{ backgroundImage: `url(${portraitPreview})` }}
        className={`${card} cursor-pointer group-hover:-rotate-6 group-has-focus-visible:-rotate-6`}>
        <img
          src={portraitImage}
          width="512"
          height="512"
          alt=""
          fetchPriority="high"
          className="size-full object-cover"
        />
        <span className={badge}>
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true">
            <path d="M2 2h4.5v4.5H2zM9.5 2H14v4.5H9.5zM2 9.5h4.5V14H2zM9.5 9.5v2M9.5 14H11M14 9.5h-2M14 12v2" />
          </svg>
        </span>
      </button>
      {open !== undefined && <ProfileModal open={open} onClose={() => setOpen(false)} />}
    </div>
  );
}
