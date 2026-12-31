"use client";
import { Alert, Flex, Segmented, Select } from "antd";
import { useEffect, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { adminData } from "@/constants/adminPath";
import { statsDays } from "@/constants/visits";
import type { DayCounts } from "@/types/visit";
import { readAdminData } from "@/utils/browser";
import { fillText } from "@/utils/text";
import { keepPage, makeReport, sumCounts } from "@/utils/visit";
import { AdminScreen } from "../AdminScreen";
import { Loading } from "../Loading";
import { StatsReport } from "../StatsReport";

const { stats: text, loadFailed } = adminMessages;

const week = 7;
const periods = [1, week, statsDays].map((count) => ({
  value: count,
  label: count === 1 ? text.today : fillText(text.days, { count }),
}));

function Stats({ days }: { days: DayCounts[] }) {
  const [period, setPeriod] = useState(week);
  const [page, setPage] = useState<string>();

  // Every page of the whole time, so that another period does not take away the chosen one
  const { pages } = makeReport(sumCounts(days.map(({ counts }) => counts)));
  const pageOptions = pages.map((stat) => ({ value: stat.page, label: stat.page }));

  const inPeriod = days.slice(0, period);
  const shown = page ? inPeriod.map(({ day, counts }) => ({ day, counts: keepPage(counts, page) })) : inPeriod;

  return (
    <>
      <Flex wrap gap="middle" align="center">
        <Segmented aria-label={text.period} options={periods} value={period} onChange={setPeriod} />
        <Select
          allowClear
          showSearch
          aria-label={text.filterPage}
          placeholder={text.allPages}
          options={pageOptions}
          value={page}
          onChange={setPage}
          className="w-72 max-w-full"
        />
      </Flex>
      <StatsReport key={page} days={shown} page={page} />
    </>
  );
}

export function StatsScreen() {
  const [days, setDays] = useState<DayCounts[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    readAdminData<DayCounts[]>(`${adminData}stats/`)
      .then(setDays)
      .catch(() => setFailed(true));
  }, []);

  return (
    <AdminScreen title={text.title} lead={text.lead}>
      {failed && <Alert type="error" showIcon role="alert" title={loadFailed} className="text-sm" />}
      {!failed && !days && <Loading />}
      {days && <Stats days={days} />}
    </AdminScreen>
  );
}
