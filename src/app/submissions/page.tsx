"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, NativeSelect } from "@/components/field";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge, StatusBadge, UrgencyDot } from "@/components/status-badge";
import {
  daysUntilExpected,
  expectedResultDate,
  submissionUrgency,
  waitingDays,
} from "@/lib/compute";
import { useData } from "@/lib/store";
import { SUBMISSION_STATUSES } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function SubmissionsPage() {
  const { db, hydrated } = useData();
  const [q, setQ] = useState("");
  const [venueId, setVenueId] = useState("全部");
  const [workId, setWorkId] = useState("全部");
  const [status, setStatus] = useState("全部");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const list = useMemo(() => {
    return db.submissions
      .filter((s) => {
        if (venueId !== "全部" && s.venueId !== venueId) return false;
        if (workId !== "全部" && s.workId !== workId) return false;
        if (status !== "全部" && s.status !== status) return false;
        if (from && s.submittedAt < from) return false;
        if (to && s.submittedAt > to) return false;
        if (q.trim()) {
          const blob = `${s.workName} ${s.venueName} ${s.notes} ${s.editorFeedback}`.toLowerCase();
          if (!blob.includes(q.trim().toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [db.submissions, q, venueId, workId, status, from, to]);

  if (!hydrated) return <LoadingScreen />;

  return (
    <div>
      <PageHeader
        title="投稿记录"
        description="每一次投稿都是独立记录。等待天数按今天自动计算。"
        actions={
          <Link href="/submissions/new" className={cn(buttonVariants())}>
            新增投稿
          </Link>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="搜索">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="作品或期刊…" />
        </Field>
        <Field label="投稿对象">
          <NativeSelect value={venueId} onChange={(e) => setVenueId(e.target.value)}>
            <option value="全部">全部</option>
            {db.venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="作品">
          <NativeSelect value={workId} onChange={(e) => setWorkId(e.target.value)}>
            <option value="全部">全部</option>
            {db.works.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="状态">
          <NativeSelect value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>全部</option>
            {SUBMISSION_STATUSES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="起始日期">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="结束日期">
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="还没有投稿记录"
          description="把一次投出记下来，之后就能算等待天数。"
          actionHref="/submissions/new"
          actionLabel="新增投稿"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">作品</th>
                <th className="px-4 py-3 font-medium">对象</th>
                <th className="px-4 py-3 font-medium">日期</th>
                <th className="px-4 py-3 font-medium">已等待</th>
                <th className="px-4 py-3 font-medium">预计结果</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">提醒</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => {
                const urgency = submissionUrgency(s, db.settings);
                const remaining = daysUntilExpected(s);
                return (
                  <tr key={s.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <Link href={`/submissions/${s.id}`} className="hover:underline">
                        {s.workName}
                      </Link>
                      <div className="mt-1">
                        <SampleBadge show={s.isSample} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/venues/${s.venueId}`} className="hover:underline">
                        {s.venueName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.submittedAt}</td>
                    <td className="px-4 py-3">{waitingDays(s)} 天</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {expectedResultDate(s)}
                      {urgency
                        ? remaining < 0
                          ? `（超 ${Math.abs(remaining)} 天）`
                          : `（剩 ${remaining} 天）`
                        : ""}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="px-4 py-3">
                      {urgency ? <UrgencyDot urgency={urgency} /> : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
