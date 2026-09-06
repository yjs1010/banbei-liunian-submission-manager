import { Badge } from "@/components/ui/badge";
import type { SubmissionStatus, Urgency } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_CLASS: Record<SubmissionStatus, string> = {
  准备投稿: "bg-stone-100 text-stone-700 border-stone-200",
  已投稿: "bg-sky-50 text-sky-800 border-sky-100",
  审稿中: "bg-amber-50 text-amber-900 border-amber-100",
  需跟进: "bg-orange-50 text-orange-900 border-orange-100",
  拟转投: "bg-violet-50 text-violet-900 border-violet-100",
  已退稿: "bg-stone-100 text-stone-600 border-stone-200",
  已录用: "bg-emerald-50 text-emerald-900 border-emerald-100",
  已发表: "bg-teal-50 text-teal-900 border-teal-100",
  已撤稿: "bg-stone-100 text-stone-500 border-stone-200",
  暂缓: "bg-stone-100 text-stone-600 border-stone-200",
};

export function StatusBadge({ status }: { status: SubmissionStatus | string }) {
  const extra = STATUS_CLASS[status as SubmissionStatus];
  return (
    <Badge
      variant="outline"
      className={cn("rounded-md font-normal", extra ?? "bg-muted")}
    >
      {status}
    </Badge>
  );
}

export function UrgencyDot({ urgency }: { urgency: Urgency | "提醒" }) {
  const label =
    urgency === "超期" ? "超期" : urgency === "临近" ? "临近" : urgency === "正常" ? "正常" : "提醒";
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span
        className={cn(
          "inline-block size-1.5 rounded-full",
          urgency === "超期" && "bg-[var(--urgency-overdue)]",
          urgency === "临近" && "bg-[var(--urgency-near)]",
          urgency === "正常" && "bg-[var(--urgency-ok)]",
          urgency === "提醒" && "bg-stone-400",
        )}
      />
      {label}
    </span>
  );
}

export function SampleBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <Badge
      variant="outline"
      className="rounded-md border-[var(--sample-border)] bg-[var(--sample-bg)] font-normal text-[var(--sample-fg)]"
    >
      示例
    </Badge>
  );
}
