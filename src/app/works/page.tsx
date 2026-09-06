"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, NativeSelect } from "@/components/field";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { currentSubmissionsForWork } from "@/lib/compute";
import { useData } from "@/lib/store";
import { WORK_GENRES, WORK_STATUSES } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function WorksPage() {
  const { db, hydrated } = useData();
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("全部");
  const [status, setStatus] = useState("全部");
  const [tag, setTag] = useState("全部");
  const [penName, setPenName] = useState("全部");

  const tags = useMemo(
    () => Array.from(new Set(db.works.flatMap((w) => w.tags))).sort(),
    [db.works],
  );
  const penNames = useMemo(
    () =>
      Array.from(new Set(db.works.map((w) => w.penName).filter(Boolean))).sort(),
    [db.works],
  );

  const list = useMemo(() => {
    return db.works
      .filter((w) => {
        if (genre !== "全部" && w.genre !== genre) return false;
        if (status !== "全部" && w.status !== status) return false;
        if (tag !== "全部" && !w.tags.includes(tag)) return false;
        if (penName !== "全部" && w.penName !== penName) return false;
        if (q.trim()) {
          const blob = [w.name, w.synopsis, w.notes, w.tags.join(" "), w.penName]
            .join(" ")
            .toLowerCase();
          if (!blob.includes(q.trim().toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [db.works, q, genre, status, tag, penName]);

  if (!hydrated) return <LoadingScreen />;

  return (
    <div>
      <PageHeader
        title="作品库"
        description="管理篇目、版本与当前投稿状态。"
        actions={
          <Link href="/works/new" className={cn(buttonVariants())}>
            新增作品
          </Link>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="搜索">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="名称、标签…" />
        </Field>
        <Field label="体裁">
          <NativeSelect value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option>全部</option>
            {WORK_GENRES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="状态">
          <NativeSelect value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>全部</option>
            {WORK_STATUSES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="标签">
          <NativeSelect value={tag} onChange={(e) => setTag(e.target.value)}>
            <option>全部</option>
            {tags.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="笔名">
          <NativeSelect value={penName} onChange={(e) => setPenName(e.target.value)}>
            <option>全部</option>
            {penNames.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="还没有作品"
          description="先记下篇名和体裁即可，正文不必上传。"
          actionHref="/works/new"
          actionLabel="新增作品"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">作品</th>
                <th className="px-4 py-3 font-medium">体裁</th>
                <th className="px-4 py-3 font-medium">字数</th>
                <th className="px-4 py-3 font-medium">作品状态</th>
                <th className="px-4 py-3 font-medium">当前投稿</th>
                <th className="px-4 py-3 font-medium">笔名</th>
              </tr>
            </thead>
            <tbody>
              {list.map((w) => {
                const current = currentSubmissionsForWork(db, w.id)[0];
                return (
                  <tr key={w.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <Link href={`/works/${w.id}`} className="hover:underline">
                        {w.name}
                      </Link>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <SampleBadge show={w.isSample} />
                        {w.tags.map((t) => (
                          <span key={t} className="text-[11px] text-muted-foreground">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{w.genre}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {w.wordCount ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={w.status} />
                    </td>
                    <td className="px-4 py-3">
                      {current ? (
                        <span className="text-muted-foreground">
                          {current.venueName}
                          <span className="mx-1">·</span>
                          {current.status}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">无在投</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {w.penName || "—"}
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
