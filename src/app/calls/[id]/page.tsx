"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { daysUntilDeadline, deriveCallStatus } from "@/lib/compute";
import { formatDate } from "@/lib/dates";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function CallDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated, deleteCall } = useData();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const call = db.calls.find((c) => c.id === id);

  if (!hydrated) return <LoadingScreen />;
  if (!call) {
    return (
      <EmptyState title="未找到征稿" description="" actionHref="/calls" actionLabel="返回" />
    );
  }

  const derived = deriveCallStatus(call, db.settings);
  const left = daysUntilDeadline(call.deadline);
  const matchingWorks = db.works.filter((w) =>
    call.suitableGenres.includes(w.genre),
  );

  return (
    <div>
      <PageHeader
        title={call.name}
        description={`${call.organizer} · ${call.type}`}
        actions={
          <>
            <SampleBadge show={call.isSample} />
            <Link
              href={`/calls/${call.id}/edit`}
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
      <div className="mb-6 flex items-center gap-3">
        <StatusBadge status={derived} />
        <span className="text-sm text-muted-foreground">
          {left == null
            ? "无截止日期"
            : left < 0
              ? `已截止 ${Math.abs(left)} 天`
              : `距截止还有 ${left} 天`}
        </span>
      </div>
      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Info label="开始日期" value={formatDate(call.startAt)} />
        <Info label="截止日期" value={formatDate(call.deadline)} />
        <Info label="适合体裁" value={call.suitableGenres.join("、") || "—"} />
        <Info label="字数要求" value={call.wordCountRequirement || "—"} />
        <Info label="主题" value={call.theme || "—"} />
        <Info label="奖金/稿费" value={call.prize || "—"} />
        <Info label="投稿方式" value={call.submissionMethod || "—"} />
        <Info label="来源" value={call.source || "—"} />
        <Info label="核验日期" value={formatDate(call.verifiedAt)} />
      </section>
      {call.notes ? (
        <section className="mb-8">
          <h2 className="font-heading mb-2 text-lg">备注</h2>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {call.notes}
          </p>
        </section>
      ) : null}
      <section>
        <h2 className="font-heading mb-2 text-lg">体裁相符的现有作品</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          第一版只按体裁对照，不做自动推荐。
        </p>
        {matchingWorks.length === 0 ? (
          <p className="text-sm text-muted-foreground">作品库中暂无相同体裁。</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {matchingWorks.map((w) => (
              <li key={w.id}>
                <Link
                  href={`/works/${w.id}`}
                  className="rounded-md border bg-card px-3 py-1.5 text-sm hover:bg-muted"
                >
                  {w.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="删除这条征稿？"
        description="删除后无法恢复。"
        confirmLabel="删除"
        destructive
        onConfirm={() => {
          deleteCall(call.id);
          router.push("/calls");
        }}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  );
}
