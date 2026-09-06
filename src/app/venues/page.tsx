"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, NativeSelect } from "@/components/field";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge } from "@/components/status-badge";
import { submissionsForVenue } from "@/lib/compute";
import { useData } from "@/lib/store";
import { VENUE_TYPES } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function VenuesPage() {
  const { db, hydrated } = useData();
  const [q, setQ] = useState("");
  const [type, setType] = useState("全部");

  const list = useMemo(() => {
    return db.venues
      .filter((v) => {
        if (type !== "全部" && v.type !== type) return false;
        if (q.trim()) {
          const blob = `${v.name} ${v.organizer} ${v.email} ${v.wechatAccount} ${v.notes} ${v.source}`.toLowerCase();
          if (!blob.includes(q.trim().toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name, "zh"));
  }, [db.venues, q, type]);

  if (!hydrated) return <LoadingScreen />;

  return (
    <div>
      <PageHeader
        title="期刊与平台"
        description="投稿入口会变。请保留核验日期和信息来源。"
        actions={
          <Link href="/venues/new" className={cn(buttonVariants())}>
            新增
          </Link>
        }
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <Field label="搜索">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="名称、邮箱…" />
        </Field>
        <Field label="类型">
          <NativeSelect value={type} onChange={(e) => setType(e.target.value)}>
            <option>全部</option>
            {VENUE_TYPES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      {list.length === 0 ? (
        <EmptyState
          title="还没有期刊或平台"
          description="先把常投的几家记下来。"
          actionHref="/venues/new"
          actionLabel="新增"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">名称</th>
                <th className="px-4 py-3 font-medium">类型</th>
                <th className="px-4 py-3 font-medium">审稿周期</th>
                <th className="px-4 py-3 font-medium">最近核验</th>
                <th className="px-4 py-3 font-medium">投过次数</th>
              </tr>
            </thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <Link href={`/venues/${v.id}`} className="hover:underline">
                      {v.name}
                    </Link>
                    <div className="mt-1">
                      <SampleBadge show={v.isSample} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{v.type}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {v.expectedReviewDays == null ? "—" : `${v.expectedReviewDays} 天`}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {v.lastVerifiedAt ?? "未核验"}
                  </td>
                  <td className="px-4 py-3">
                    {submissionsForVenue(db, v.id).length}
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
