"use client";
import { Tooltip } from "antd";
import { topOfScale } from "@/utils/chart";

export type DayPoint = { day: string; value: number; details: string };

const mostLabels = 4;
const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function showDay(day: string) {
  return dayFormat.format(new Date(day));
}

type DayBarProps = { point: DayPoint; top: number; labelled: boolean };

// The whole height of the column answers to the pointer, not only the bar
function DayBar({ point, top, labelled }: DayBarProps) {
  const { day, value, details } = point;
  const name = showDay(day);

  const tooltip = (
    <>
      <p>{details}</p>
      <p className="opacity-75">{name}</p>
    </>
  );

  return (
    <li className="relative h-full min-w-0 flex-1">
      <Tooltip title={tooltip}>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard reaches the values of a day too */}
        <div tabIndex={0} role="img" aria-label={`${name}: ${details}`} className="group h-full px-px">
          <div className="flex h-full items-end justify-center group-hover:bg-muted/60">
            <div
              className="w-full max-w-6 rounded-t-sm bg-primary group-hover:opacity-80"
              style={{ height: `${(value / top) * 100}%` }}
            />
          </div>
        </div>
      </Tooltip>
      {labelled && (
        <span className="absolute top-full left-1/2 mt-2 -translate-x-1/2 text-xs whitespace-nowrap text-muted-foreground">
          {name}
        </span>
      )}
    </li>
  );
}

// One bar for each day, the oldest first
export function DayChart({ points, label }: { points: DayPoint[]; label: string }) {
  const top = topOfScale(Math.max(...points.map(({ value }) => value)));
  const last = points.length - 1;
  const labelStep = Math.ceil(points.length / mostLabels);

  return (
    <div className="flex gap-3 pe-4 pt-2 pb-8">
      <div
        aria-hidden="true"
        className="flex h-48 flex-col justify-between text-end text-xs/none text-muted-foreground tabular-nums">
        {[top, top / 2, 0].map((tick) => (
          <span key={tick} className="-my-1.5">
            {tick.toLocaleString("en")}
          </span>
        ))}
      </div>
      <div className="relative h-48 min-w-0 flex-1">
        <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
          <hr className="border-border" />
          <hr className="border-border" />
          <hr className="border-border" />
        </div>
        <ol aria-label={label} className="relative flex h-full">
          {points.map((point, index) => (
            <DayBar key={point.day} point={point} top={top} labelled={(last - index) % labelStep === 0} />
          ))}
        </ol>
      </div>
    </div>
  );
}
