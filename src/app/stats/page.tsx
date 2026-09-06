"use client";

import Link from "next/link";
import { LoadingScreen, PageHeader } from "@/components/page-header";
import { computeStats } from "@/lib/compute";
import { formatMonth, lastNMonths, monthKey } from "@/lib/dates";
import { useData } from "@/lib/store";

export default function StatsPage() {
  const { db, hydrated } = useData();
  if (!hydrated) return <LoadingScreen />;

  const stats = computeStats(db);
  const months = lastNMonths(12);
  const byMonth = months.map((m) => ({
    m,
    n: db.submissions.filter((s) => monthKey(s.submittedAt) === m).length,
  }));
  const maxMonth = Math.max(1, ...byMonth.map((x) => x.n));

  const venueCounts = Object.entries(
    db.submissions.reduce<Record<string, { name: string; n: number }>>(
      (acc, s) => {
        acc[s.venueId] = acc[s.venueId] ?? { name: s.venueName, n: 0 };
        acc[s.venueId].n += 1;
        return acc;
      },
      {},
    ),
  ).sort((a, b) => b[1].n - a[1].n);

  const workCounts = Object.entries(
    db.submissions.reduce<Record<string, { name: string; n: number }>>(
      (acc, s) => {
        acc[s.workId] = acc[s.workId] ?? { name: s.workName, n: 0 };
        acc[s.workId].n += 1;
        return acc;
      },
      {},
    ),
  ).sort((a, b) => b[1].n - a[1].n);

  const cards = [
    { label: "总作品数", value: String(stats.workCount) },
    { label: "总投稿次数", value: String(stats.totalSubmissions) },
    { label: "正在审稿", value: String(stats.inReviewCount) },
    { label: "退稿数", value: String(stats.rejectedCount) },
    { label: "录用数", value: String(stats.acceptedCount) },
    { label: "发表数", value: String(stats.publishedCount) },
    {
      label: "录用率",
      value:
        stats.acceptanceRate == null
          ? "尚无已结束投稿"
          : `${Math.round(stats.acceptanceRate * 1000) / 10}%`,
      hint: "已录用 ÷（录用 + 退稿 + 发表）",
    },
  ];

  return (
    <div>
      <PageHeader
        title="数据统计"
        description="只看对日常有用的数字。录用率不含仍在审稿的记录。"
      />
      <section className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border bg-card px-4 py-4">
            <p className="text-xs text-muted-foreground">{c.label}</p>
            <p className="mt-2 font-heading text-2xl">{c.value}</p>
            {"hint" in c && c.hint ? (
              <p className="mt-1 text-[11px] text-muted-foreground">{c.hint}</p>
            ) : null}
          </div>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-4 text-lg">月度投稿趋势</h2>
        <div className="flex h-40 items-end gap-2 rounded-xl border bg-card px-4 py-4">
          {byMonth.map((x) => (
            <div key={x.m} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full max-w-8 rounded-sm bg-primary/70"
                style={{ height: `${(x.n / maxMonth) * 100}%`, minHeight: x.n ? 4 : 0 }}
                title={`${formatMonth(x.m)} ${x.n} 次`}
              />
              <span className="text-[10px] text-muted-foreground">
                {x.m.slice(5)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-heading mb-3 text-lg">各期刊/平台投稿次数</h2>
          {venueCounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">暂无。</p>
          ) : (
            <ul className="divide-y rounded-xl border bg-card">
              {venueCounts.map(([id, v]) => (
                <li key={id} className="flex justify-between px-4 py-2.5 text-sm">
                  <Link href={`/venues/${id}`} className="hover:underline">
                    {v.name}
                  </Link>
                  <span className="text-muted-foreground">{v.n}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="font-heading mb-3 text-lg">各作品投稿次数</h2>
          {workCounts.length === 0 ? (
            <p className="text-sm text-muted-foreground">暂无。</p>
          ) : (
            <ul className="divide-y rounded-xl border bg-card">
              {workCounts.map(([id, v]) => (
                <li key={id} className="flex justify-between px-4 py-2.5 text-sm">
                  <Link href={`/works/${id}`} className="hover:underline">
                    {v.name}
                  </Link>
                  <span className="text-muted-foreground">{v.n}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
