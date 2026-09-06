"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Field } from "@/components/field";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge, StatusBadge, UrgencyDot } from "@/components/status-badge";
import {
  currentSubmissionsForWork,
  daysUntilExpected,
  expectedResultDate,
  submissionUrgency,
  submissionsForWork,
  waitingDays,
} from "@/lib/compute";
import { formatDate, formatDateTime, todayISO } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function WorkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated, deleteWork, upsertVersion, deleteVersion, upsertTodo } =
    useData();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [ver, setVer] = useState("");
  const [verNote, setVerNote] = useState("");
  const [todoText, setTodoText] = useState("");

  const work = db.works.find((w) => w.id === id);
  const history = useMemo(
    () => (work ? submissionsForWork(db, work.id) : []),
    [db, work],
  );
  const current = work ? currentSubmissionsForWork(db, work.id) : [];
  const versions = db.versions
    .filter((v) => v.workId === id)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  const todos = db.todos.filter(
    (t) => t.targetType === "work" && t.targetId === id,
  );
  const venues = Array.from(new Set(history.map((s) => s.venueId)));

  if (!hydrated) return <LoadingScreen />;
  if (!work) {
    return (
      <EmptyState
        title="未找到作品"
        description="记录可能已被删除。"
        actionHref="/works"
        actionLabel="返回作品库"
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={work.name}
        description={`${work.genre} · ${work.creationType} · ${work.penName || "未填笔名"}`}
        actions={
          <>
            <SampleBadge show={work.isSample} />
            <Link
              href={`/submissions/new?workId=${work.id}`}
              className={cn(buttonVariants())}
            >
              新增投稿
            </Link>
            <Link
              href={`/works/${work.id}/edit`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              编辑
            </Link>
            <Button variant="destructive" onClick={() => setConfirm(true)}>
              删除
            </Button>
          </>
        }
      />

      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Info label="当前状态" value={work.status} />
        <Info label="当前版本" value={work.currentVersion || "—"} />
        <Info label="字数" value={work.wordCount == null ? "—" : String(work.wordCount)} />
        <Info label="完成日期" value={formatDate(work.completedAt)} />
        <Info label="本地文件" value={work.localPath || "未填写"} />
        <Info label="标签" value={work.tags.join("、") || "无"} />
        <Info label="创建时间" value={formatDateTime(work.createdAt)} />
        <Info label="最后修改" value={formatDateTime(work.updatedAt)} />
      </section>

      {work.synopsis ? (
        <section className="mb-10">
          <h2 className="font-heading mb-2 text-lg">作品简介</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {work.synopsis}
          </p>
        </section>
      ) : null}
      {work.notes ? (
        <section className="mb-10">
          <h2 className="font-heading mb-2 text-lg">备注</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {work.notes}
          </p>
        </section>
      ) : null}

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">当前投稿状态</h2>
        {current.length === 0 ? (
          <p className="text-sm text-muted-foreground">目前没有在投记录。</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {current.map((s) => {
              const urgency = submissionUrgency(s, db.settings);
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <Link href={`/submissions/${s.id}`} className="hover:underline">
                    {s.venueName}
                  </Link>
                  <StatusBadge status={s.status} />
                  <span className="text-sm text-muted-foreground">
                    已等待 {waitingDays(s)} 天
                  </span>
                  {urgency ? <UrgencyDot urgency={urgency} /> : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">投稿时间线</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          历史永久保留。按投稿日期排列。
        </p>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">尚无投稿。</p>
        ) : (
          <ol className="relative ml-2 border-l border-border pl-6">
            {history.map((s) => {
              const remaining = daysUntilExpected(s);
              const urgency = submissionUrgency(s, db.settings);
              return (
                <li key={s.id} className="mb-8">
                  <span className="absolute -left-1.5 mt-1.5 size-3 rounded-full border bg-background" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/venues/${s.venueId}`}
                      className="font-medium hover:underline"
                    >
                      {s.venueName}
                    </Link>
                    <StatusBadge status={s.status} />
                    <span className="text-xs text-muted-foreground">{s.type}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDate(s.submittedAt)} 投出 · {s.method} · 版本 {s.manuscriptVersion}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    已等待 {waitingDays(s)} 天 · 预计审稿 {s.expectedReviewDays} 天 · 预计结果{" "}
                    {expectedResultDate(s)}
                    {s.resultAt ? ` · 实际结果 ${formatDate(s.resultAt)}` : ""}
                    {urgency
                      ? remaining < 0
                        ? ` · 超期 ${Math.abs(remaining)} 天`
                        : ` · 还剩 ${remaining} 天`
                      : ""}
                  </p>
                  {s.editorFeedback ? (
                    <p className="mt-2 rounded-md bg-muted/60 px-3 py-2 text-sm leading-relaxed">
                      {s.editorFeedback}
                    </p>
                  ) : null}
                  <Link
                    href={`/submissions/${s.id}`}
                    className="mt-2 inline-block text-xs hover:underline"
                  >
                    打开这条记录
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">历史投稿对象</h2>
        {venues.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无。</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {venues.map((vid) => {
              const v = db.venues.find((x) => x.id === vid);
              const name =
                v?.name ?? history.find((s) => s.venueId === vid)?.venueName ?? vid;
              return (
                <li key={vid}>
                  <Link
                    href={`/venues/${vid}`}
                    className="rounded-md border bg-card px-3 py-1.5 text-sm hover:bg-muted"
                  >
                    {name}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">退稿与编辑反馈</h2>
        {history.filter((s) => s.status === "已退稿" || s.editorFeedback).length ===
        0 ? (
          <p className="text-sm text-muted-foreground">暂无。</p>
        ) : (
          <ul className="space-y-3">
            {history
              .filter((s) => s.status === "已退稿" || s.editorFeedback)
              .map((s) => (
                <li key={s.id} className="rounded-xl border bg-card px-4 py-3">
                  <p className="text-sm">
                    {s.venueName}
                    <span className="mx-2 text-muted-foreground">
                      {formatDate(s.resultAt ?? s.submittedAt)}
                    </span>
                    <StatusBadge status={s.status} />
                  </p>
                  {s.editorFeedback ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {s.editorFeedback}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">无文字反馈。</p>
                  )}
                </li>
              ))}
          </ul>
        )}
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">版本记录</h2>
        <form
          className="mb-4 grid gap-3 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ver.trim()) return;
            upsertVersion({
              id: createId("ver"),
              workId: work.id,
              version: ver.trim(),
              note: verNote,
              wordCount: work.wordCount,
              recordedAt: todayISO(),
              isSample: false,
            });
            setVer("");
            setVerNote("");
          }}
        >
          <Field label="版本号">
            <Input value={ver} onChange={(e) => setVer(e.target.value)} placeholder="v1.2" />
          </Field>
          <Field label="说明">
            <Input value={verNote} onChange={(e) => setVerNote(e.target.value)} />
          </Field>
          <div className="flex items-end">
            <Button type="submit">记一版</Button>
          </div>
        </form>
        {versions.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无版本记录。</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {versions.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="text-sm">
                    {v.version}
                    <span className="ml-2 text-muted-foreground">{v.recordedAt}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{v.note || "无说明"}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteVersion(v.id)}>
                  删除
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-heading mb-3 text-lg">相关待办</h2>
        <form
          className="mb-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!todoText.trim()) return;
            upsertTodo({
              id: createId("todo"),
              content: todoText.trim(),
              targetType: "work",
              targetId: work.id,
              dueAt: null,
              priority: "中",
              status: "待处理",
              notes: "",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              isSample: false,
            });
            setTodoText("");
          }}
        >
          <Input
            value={todoText}
            onChange={(e) => setTodoText(e.target.value)}
            placeholder="为这篇作品添加待办"
          />
          <Button type="submit">添加</Button>
        </form>
        {todos.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无待办。</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {todos.map((t) => (
              <li key={t.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span>
                  {t.content}
                  <span className="ml-2 text-muted-foreground">
                    {t.status}
                    {t.dueAt ? ` · ${t.dueAt}` : ""}
                  </span>
                </span>
                <Link href="/todos" className="text-xs hover:underline">
                  去待办
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="删除这篇作品？"
        description="将同时删除其投稿记录、版本和相关待办。投稿历史一旦删除无法恢复，请先导出备份。"
        confirmLabel="删除"
        destructive
        onConfirm={() => {
          deleteWork(work.id);
          router.push("/works");
        }}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm break-all">{value}</p>
    </div>
  );
}
