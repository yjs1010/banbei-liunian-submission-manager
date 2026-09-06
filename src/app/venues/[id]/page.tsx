"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { SampleBadge, StatusBadge } from "@/components/status-badge";
import { submissionsForVenue } from "@/lib/compute";
import { formatDate, formatDateTime } from "@/lib/dates";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function VenueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated, deleteVenue, venueHasSubmissions } = useData();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const venue = db.venues.find((v) => v.id === id);
  const history = venue ? submissionsForVenue(db, venue.id) : [];
  const todos = db.todos.filter(
    (t) => t.targetType === "venue" && t.targetId === id,
  );

  if (!hydrated) return <LoadingScreen />;
  if (!venue) {
    return (
      <EmptyState
        title="未找到记录"
        description="期刊或平台可能已被删除。"
        actionHref="/venues"
        actionLabel="返回"
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={venue.name}
        description={`${venue.type} · ${venue.organizer || "主办方未填"}`}
        actions={
          <>
            <SampleBadge show={venue.isSample} />
            <Link
              href={`/submissions/new`}
              className={cn(buttonVariants())}
            >
              记一笔投稿
            </Link>
            <Link
              href={`/venues/${venue.id}/edit`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              编辑
            </Link>
            <Button
              variant="destructive"
              onClick={() => {
                if (venueHasSubmissions(venue.id)) setBlocked(true);
                else setConfirm(true);
              }}
            >
              删除
            </Button>
          </>
        }
      />

      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Info label="级别/定位" value={venue.positioning || "—"} />
        <Info
          label="适合体裁"
          value={venue.suitableGenres.join("、") || "—"}
        />
        <Info label="字数要求" value={venue.wordCountRequirement || "—"} />
        <Info label="投稿方式" value={venue.submissionMethod || "—"} />
        <Info label="投稿邮箱" value={venue.email || "—"} />
        <Info label="在线投稿地址" value={venue.onlineUrl || "—"} />
        <Info label="微信公众号" value={venue.wechatAccount || "—"} />
        <Info
          label="预计审稿周期"
          value={
            venue.expectedReviewDays == null
              ? "—"
              : `${venue.expectedReviewDays} 天`
          }
        />
        <Info
          label="一稿多投"
          value={
            venue.allowsSimultaneous == null
              ? "不详"
              : venue.allowsSimultaneous
                ? "允许"
                : "不允许"
          }
        />
        <Info label="最近核验日期" value={formatDate(venue.lastVerifiedAt)} />
        <Info label="信息来源" value={venue.source || "—"} />
        <Info label="最后修改" value={formatDateTime(venue.updatedAt)} />
      </section>

      <section className="mb-8">
        <h2 className="font-heading mb-2 text-lg">退稿/转投规则</h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {venue.rejectionRules || "未填写"}
        </p>
      </section>
      <section className="mb-8">
        <h2 className="font-heading mb-2 text-lg">稿费信息</h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {venue.feeInfo || "未填写"}
        </p>
      </section>
      {venue.notes ? (
        <section className="mb-8">
          <h2 className="font-heading mb-2 text-lg">备注</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {venue.notes}
          </p>
        </section>
      ) : null}

      <section className="mb-8">
        <h2 className="font-heading mb-3 text-lg">以前收到过的稿</h2>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">尚无投稿记录。</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {history.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div>
                  <Link href={`/works/${s.workId}`} className="hover:underline">
                    {s.workName}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {s.submittedAt} · {s.type}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={s.status} />
                  <Link
                    href={`/submissions/${s.id}`}
                    className="text-xs hover:underline"
                  >
                    记录
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-heading mb-2 text-lg">相关待办</h2>
        {todos.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无。</p>
        ) : (
          <ul className="text-sm text-muted-foreground">
            {todos.map((t) => (
              <li key={t.id}>{t.content}</li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="删除这家期刊/平台？"
        description="没有关联投稿时才允许删除。"
        confirmLabel="删除"
        destructive
        onConfirm={() => {
          deleteVenue(venue.id);
          router.push("/venues");
        }}
      />
      <ConfirmDialog
        open={blocked}
        onOpenChange={setBlocked}
        title="无法删除"
        description="仍有投稿记录关联此对象。投稿历史需永久保留，请先保留这家资料，或仅在备注中标记停用。"
        confirmLabel="知道了"
        onConfirm={() => setBlocked(false)}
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
