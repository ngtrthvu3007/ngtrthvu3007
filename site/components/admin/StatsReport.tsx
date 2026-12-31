"use client";
import { Empty, Flex, Statistic, Table, type TableColumnsType, Tag } from "antd";
import { adminMessages } from "@/constants/adminMessages";
import { direct } from "@/constants/visits";
import type { DayCounts, MoveStat, PageStat } from "@/types/visit";
import { fillText } from "@/utils/text";
import { makeReport, sumCounts } from "@/utils/visit";
import { AdminSection } from "./AdminSection";
import { BarList } from "./BarList";
import { DayChart, type DayPoint } from "./DayChart";

const { stats: text } = adminMessages;

const countryNames = new Intl.DisplayNames("en", { type: "region" });
const clickLabels = new Map(Object.entries(text.clicks));
const deviceLabels = new Map(Object.entries(text.deviceNames));

// 95 seconds are 1:35
function showTime(seconds: number) {
  const whole = Math.round(seconds);
  const rest = String(whole % 60).padStart(2, "0");

  return `${Math.floor(whole / 60)}:${rest}`;
}

function showCountry(code: string) {
  return code.length === 2 ? countryNames.of(code) : text.unknown;
}

function showPlace(name: string) {
  if (name === direct) return text.direct;

  return <span className="inline-block max-w-xs font-mono text-tiny wrap-anywhere whitespace-normal">{name}</span>;
}

function timeColumn(title: string, name: "average" | "longest" | "shortest"): TableColumnsType<PageStat>[number] {
  return { title, dataIndex: name, align: "end", sorter: (a, b) => a[name] - b[name], render: showTime };
}

const pageColumns: TableColumnsType<PageStat> = [
  { title: text.page, dataIndex: "page", render: showPlace },
  { title: text.views, dataIndex: "views", align: "end", sorter: (a, b) => a.views - b.views },
  timeColumn(text.average, "average"),
  timeColumn(text.longest, "longest"),
  timeColumn(text.shortest, "shortest"),
];

const moveColumns: TableColumnsType<MoveStat> = [
  { title: text.from, dataIndex: "from", render: showPlace },
  {
    title: text.to,
    dataIndex: "to",
    filters: [
      { text: text.pages, value: false },
      { text: text.toClicks, value: true },
    ],
    onFilter: (value, { clicked }) => clicked === value,
    render: (to: string, { clicked }) => (
      <>
        {clicked && <Tag className="me-2">{text.clicked}</Tag>}
        {clickLabels.get(to) ?? showPlace(to)}
      </>
    ),
  },
  // Always in sight, also when the names are wider than a phone
  { title: text.times, dataIndex: "count", align: "end", fixed: "end", sorter: (a, b) => a.count - b.count },
];

const tableProps = {
  size: "small",
  scroll: { x: "max-content" },
  pagination: { defaultPageSize: 10, hideOnSinglePage: true, showSizeChanger: false },
} as const;

function makePoint({ day, counts }: DayCounts): DayPoint {
  const { views, visits } = makeReport(counts);
  // Visits belong to the whole site, so there are none when one page is chosen
  const details = fillText(visits ? text.dayTotals : text.dayViews, { views, visits });

  return { day, value: views, details };
}

type StatsReportProps = { days: DayCounts[]; page?: string };

// The days come in with the newest first, and only with what belongs to the page when one is chosen
export function StatsReport({ days, page }: StatsReportProps) {
  const total = sumCounts(days.map(({ counts }) => counts));
  const { visits, views, average, pages, moves, sources, countries, devices } = makeReport(total);

  if (!views) return <Empty description={text.empty} />;

  const chosen = pages.find((stat) => stat.page === page);
  const points = days.map(makePoint).toReversed();

  return (
    <>
      <Flex wrap gap={48}>
        {!chosen && <Statistic title={text.visits} value={visits} />}
        <Statistic title={text.views} value={views} />
        {!chosen && <Statistic title={text.stay} value={showTime(average)} />}
        {chosen && <Statistic title={text.average} value={showTime(chosen.average)} />}
        {chosen && <Statistic title={text.longest} value={showTime(chosen.longest)} />}
        {chosen && <Statistic title={text.shortest} value={showTime(chosen.shortest)} />}
      </Flex>
      {points.length > 1 && (
        <AdminSection title={text.eachDay}>
          <DayChart points={points} label={text.eachDay} />
        </AdminSection>
      )}
      {!chosen && (
        <AdminSection title={text.pages}>
          <Table<PageStat> rowKey="page" dataSource={pages} columns={pageColumns} {...tableProps} />
        </AdminSection>
      )}
      <div className="grid gap-12 md:grid-cols-3">
        <AdminSection title={text.sources}>
          <BarList rows={sources} showName={showPlace} />
        </AdminSection>
        {!chosen && (
          <AdminSection title={text.countries}>
            <BarList rows={countries} showName={showCountry} />
          </AdminSection>
        )}
        {!chosen && (
          <AdminSection title={text.devices}>
            <BarList rows={devices} showName={(name) => deviceLabels.get(name)} />
          </AdminSection>
        )}
        {chosen && <p className="text-sm text-muted-foreground md:col-span-2">{text.onlyWhole}</p>}
      </div>
      <AdminSection title={text.moves}>
        <Table<MoveStat>
          rowKey={({ from, to, clicked }) => `${from} ${to} ${clicked}`}
          dataSource={moves}
          columns={moveColumns}
          {...tableProps}
        />
      </AdminSection>
    </>
  );
}
