"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge, StatusBadge, UrgencyDot } from "@/components/status-badge";
import {
  daysUntilExpected,
  expectedResultDate,
  submissionUrgency,
  waitingDays,
} from "@/lib/compute";
import { formatDate, formatDateTime } from "@/lib/dates";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated, deleteSubmission } = useData();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const sub = db.submissions.find((s) => s.id === id);
  const call = sub?.callId ? db.calls.find((c) => c.id === sub.callId) : null;
  const todos = db.todos.filter(
    (t) => t.targetType === "submission" && t.targetId === id,
  );

  if (!hydrated) return <LoadingScreen />;
  if (!sub) {
    return (
      <EmptyState
        title="未找到投稿记录"
        description="记录可能已被删除。"
        actionHref="/submissions"
        actionLabel="返回投稿记录"
      />
    );
  }

  const urgency = submissionUrgency(sub, db.settings);
  const remaining = daysUntilExpected(sub);

  return (
    <div>
      <PageHeader
        title={`${sub.workName} → ${sub.venueName}`}
        description={`${sub.type} · ${sub.method}`}
        actions={
          <>
            <SampleBadge show={sub.isSample} />
            <Link
              href={`/submissions/${sub.id}/edit`}
              className={cn(buttonVariants())}
            >
              编辑
            </Link>
            <Button variant="destructive" onClick={() => setConfirm(true)}>
              删除
            </Button>
          </>
        }
      />

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <StatusBadge status={sub.status} />
        {urgency ? <UrgencyDot urgency={urgency} /> : null}
      </div>

      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Info
          label="作品"
          value={sub.workName}
          href={`/works/${sub.workId}`}
        />
        <Info
          label="投稿对象"
          value={sub.venueName}
          href={`/venues/${sub.venueId}`}
        />
        <Info label="投稿日期" value={formatDate(sub.submittedAt)} />
        <Info label="已等待" value={`${waitingDays(sub)} 天`} />
        <Info label="预计审稿天数" value={`${sub.expectedReviewDays} 天`} />
        <Info
          label="预计结果日期"
          value={`${expectedResultDate(sub)}${
            urgency
              ? remaining < 0
                ? `（已超 ${Math.abs(remaining)} 天）`
                : `（还剩 ${remaining} 天）`
              : ""
          }`}
        />
        <Info label="使用版本" value={sub.manuscriptVersion || "—"} />
        <Info label="实际结果日期" value={formatDate(sub.resultAt)} />
        <Info label="计划转投日期" value={formatDate(sub.plannedResubmitAt)} />
        <Info label="稿费/奖金" value={sub.fee || "—"} />
        <Info
          label="关联征稿"
          value={call?.name ?? "无"}
          href={call ? `/calls/${call.id}` : undefined}
        />
        <Info label="最后修改" value={formatDateTime(sub.updatedAt)} />
      </section>

      {sub.editorFeedback ? (
        <section className="mb-8">
          <h2 className="font-heading mb-2 text-lg">编辑反馈</h2>
          <p className="whitespace-pre-wrap rounded-xl border bg-card px-4 py-3 text-sm leading-relaxed">
            {sub.editorFeedback}
          </p>
        </section>
      ) : null}

      {sub.notes ? (
        <section className="mb-8">
          <h2 className="font-heading mb-2 text-lg">备注</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {sub.notes}
          </p>
        </section>
      ) : null}

      <section>
        <h2 className="font-heading mb-2 text-lg">相关待办</h2>
        {todos.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            暂无。可在「待办事项」中关联本次投稿。
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {todos.map((t) => (
              <li key={t.id} className="px-4 py-3 text-sm">
                {t.content}
                <span className="ml-2 text-muted-foreground">{t.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="删除这条投稿记录？"
        description="历史投稿建议保留。删除后无法恢复。"
        confirmLabel="删除"
        destructive
        onConfirm={() => {
          deleteSubmission(sub.id);
          router.push("/submissions");
        }}
      />
    </div>
  );
}

function Info({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="rounded-xl border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      {href ? (
        <Link href={href} className="mt-1 block text-sm hover:underline">
          {value}
        </Link>
      ) : (
        <p className="mt-1 text-sm">{value}</p>
      )}
    </div>
  );
}
