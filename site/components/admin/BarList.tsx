"use client";
import type { ReactNode } from "react";
import { adminMessages } from "@/constants/adminMessages";
import type { NameStat } from "@/types/visit";

const mostRows = 8;

type BarListProps = { rows: NameStat[]; showName: (name: string) => ReactNode };

// The rows come in with the highest first, and that one fills the width
export function BarList({ rows, showName }: BarListProps) {
  const [highest] = rows;

  if (!highest) return <p className="text-sm text-muted-foreground">{adminMessages.list.empty}</p>;

  return (
    <ul className="flex flex-col gap-4">
      {rows.slice(0, mostRows).map(({ name, count }) => (
        <li key={name}>
          <div className="flex justify-between gap-4 text-sm">
            <span className="min-w-0 wrap-anywhere">{showName(name)}</span>
            <span className="tabular-nums">{count.toLocaleString("en")}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-e-sm bg-primary" style={{ width: `${(count / highest.count) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
}
