"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, NativeSelect } from "@/components/field";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { daysUntilDeadline, deriveCallStatus } from "@/lib/compute";
import { useData } from "@/lib/store";
import { CALL_STATUSES } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function CallsPage() {
  const { db, hydrated } = useData();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("全部");

  const list = useMemo(() => {
    return db.calls
      .map((c) => ({
        ...c,
        derived: deriveCallStatus(c, db.settings),
        left: daysUntilDeadline(c.deadline),
      }))
      .filter((c) => {
        if (status !== "全部" && c.derived !== status && c.status !== status)
          return false;
        if (q.trim()) {
          const blob = `${c.name} ${c.organizer} ${c.theme} ${c.source}`.toLowerCase();
          if (!blob.includes(q.trim().toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999"));
  }, [db.calls, db.settings, q, status]);

  if (!hydrated) return <LoadingScreen />;

  return (
    <div>
      <PageHeader
        title="征稿机会"
        description="记录截止日期。首页会提醒即将截止、且与现有作品体裁相符的项目。"
        actions={
          <Link href="/calls/new" className={cn(buttonVariants())}>
            新增征稿
          </Link>
        }
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <Field label="搜索">
          <Input value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <Field label="状态">
          <NativeSelect value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>全部</option>
            {CALL_STATUSES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      {list.length === 0 ? (
        <EmptyState
          title="还没有征稿机会"
          description="看到合适的征文，先把截止日期记下。"
          actionHref="/calls/new"
          actionLabel="新增征稿"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">名称</th>
                <th className="px-4 py-3 font-medium">主办方</th>
                <th className="px-4 py-3 font-medium">截止</th>
                <th className="px-4 py-3 font-medium">剩余</th>
                <th className="px-4 py-3 font-medium">状态</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <Link href={`/calls/${c.id}`} className="hover:underline">
                      {c.name}
                    </Link>
                    <div className="mt-1">
                      <SampleBadge show={c.isSample} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.organizer}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {c.deadline ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {c.left == null
                      ? "—"
                      : c.left < 0
                        ? `已过 ${Math.abs(c.left)} 天`
                        : `${c.left} 天`}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.derived} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
