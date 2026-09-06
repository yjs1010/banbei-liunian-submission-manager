"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingScreen } from "@/components/page-header";
import { SampleBadge, StatusBadge, UrgencyDot } from "@/components/status-badge";
import {
  buildAttentionList,
  computeStats,
  daysUntilExpected,
  expectedResultDate,
  IN_FLIGHT_STATUSES,
  submissionUrgency,
  waitingDays,
} from "@/lib/compute";
import { useData } from "@/lib/store";

export default function HomePage() {
  const { db, hydrated } = useData();
  if (!hydrated) return <LoadingScreen />;

  const stats = computeStats(db);
  const attention = buildAttentionList(db);
  const inFlight = db.submissions
    .filter((s) => IN_FLIGHT_STATUSES.includes(s.status) || s.status === "拟转投")
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));

  const cards = [
    { label: "作品总数", value: stats.workCount },
    { label: "正在审稿", value: stats.inReviewCount },
    { label: "待处理", value: stats.pendingCount },
    { label: "本月投稿", value: stats.monthSubmissions },
    { label: "已录用", value: stats.acceptedCount },
    { label: "已发表", value: stats.publishedCount },
  ];

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-heading text-3xl tracking-wide">今日</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          先看需要处理的事，再看还在路上的稿。
        </p>
      </header>

      <section className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border bg-card px-4 py-4 shadow-none"
          >
            <p className="text-xs tracking-wide text-muted-foreground">
              {c.label}
            </p>
            <p className="mt-2 font-heading text-3xl">{c.value}</p>
          </div>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-4 text-xl tracking-wide">今日需要关注</h2>
        {attention.length === 0 ? (
          <p className="rounded-xl border border-dashed px-5 py-8 text-sm text-muted-foreground">
            目前没有临近期限、超期或高优先级待办。
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {attention.map((item, i) => (
              <li key={`${item.kind}-${item.href}-${i}`}>
                <Link
                  href={item.href}
                  className="flex flex-col gap-1 px-4 py-3 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                  </div>
                  <UrgencyDot urgency={item.urgency} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-heading mb-4 text-xl tracking-wide">正在路上的稿件</h2>
        {inFlight.length === 0 ? (
          <p className="rounded-xl border border-dashed px-5 py-8 text-sm text-muted-foreground">
            当前没有审稿中或拟转投的记录。
          </p>
        ) : (
          <div className="grid gap-3">
            {inFlight.map((s) => {
              const urgency = submissionUrgency(s, db.settings);
              const remaining = daysUntilExpected(s);
              return (
                <Card key={s.id} size="sm">
                  <CardHeader className="flex-row items-start justify-between gap-3">
                    <div>
                      <CardTitle className="flex flex-wrap items-center gap-2 text-base font-medium">
                        <Link href={`/works/${s.workId}`} className="hover:underline">
                          {s.workName}
                        </Link>
                        <SampleBadge show={s.isSample} />
                      </CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        <Link href={`/venues/${s.venueId}`} className="hover:underline">
                          {s.venueName}
                        </Link>
                        <span className="mx-1.5">·</span>
                        {s.submittedAt} 投出
                      </p>
                    </div>
                    <StatusBadge status={s.status} />
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                    <span>已等待 {waitingDays(s)} 天</span>
                    <span>预计审稿 {s.expectedReviewDays} 天</span>
                    <span>预计结果 {expectedResultDate(s)}</span>
                    {urgency ? (
                      <span>
                        <UrgencyDot urgency={urgency} />
                        {remaining < 0
                          ? ` 超出 ${Math.abs(remaining)} 天`
                          : ` 还剩 ${remaining} 天`}
                      </span>
                    ) : null}
                    <Link
                      href={`/submissions/${s.id}`}
                      className="text-foreground hover:underline"
                    >
                      查看记录
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
