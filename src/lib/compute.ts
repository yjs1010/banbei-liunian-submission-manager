import type {
  AppDatabase,
  CallForSubmission,
  CallStatus,
  Settings,
  Submission,
  SubmissionStatus,
  Urgency,
  Work,
} from "@/lib/types";
import { addDays, daysBetween, todayISO } from "@/lib/dates";

export const IN_FLIGHT_STATUSES: SubmissionStatus[] = [
  "已投稿",
  "审稿中",
  "需跟进",
];

export const WATCH_STATUSES: SubmissionStatus[] = [
  "准备投稿",
  "已投稿",
  "审稿中",
  "需跟进",
  "拟转投",
  "暂缓",
];

export function expectedResultDate(sub: Submission): string {
  return sub.expectedResultAt ?? addDays(sub.submittedAt, sub.expectedReviewDays);
}

export function waitingDays(sub: Submission, today = todayISO()): number {
  return Math.max(0, daysBetween(sub.submittedAt, today));
}

export function daysUntilExpected(sub: Submission, today = todayISO()): number {
  return daysBetween(today, expectedResultDate(sub));
}

export function submissionUrgency(
  sub: Submission,
  settings: Settings,
  today = todayISO(),
): Urgency | null {
  if (!IN_FLIGHT_STATUSES.includes(sub.status) && sub.status !== "拟转投") {
    return null;
  }
  const remaining = daysUntilExpected(sub, today);
  if (remaining < 0) return "超期";
  if (remaining <= settings.nearbyDeadlineDays) return "临近";
  return "正常";
}

export function isOverdue(
  sub: Submission,
  settings: Settings,
  today = todayISO(),
): boolean {
  return submissionUrgency(sub, settings, today) === "超期";
}

export function deriveCallStatus(
  call: CallForSubmission,
  settings: Settings,
  today = todayISO(),
): CallStatus {
  if (call.status === "已取消" || call.status === "已投稿") return call.status;
  if (call.startAt && daysBetween(today, call.startAt) > 0) return "未开始";
  if (call.deadline) {
    const left = daysBetween(today, call.deadline);
    if (left < 0) return "已截止";
    if (left <= settings.callUpcomingDays) return "即将截止";
  }
  return "进行中";
}

export function daysUntilDeadline(
  deadline: string | null,
  today = todayISO(),
): number | null {
  if (!deadline) return null;
  return daysBetween(today, deadline);
}

export function currentSubmissionsForWork(
  db: AppDatabase,
  workId: string,
): Submission[] {
  return db.submissions
    .filter((s) => s.workId === workId && WATCH_STATUSES.includes(s.status))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export function submissionsForWork(
  db: AppDatabase,
  workId: string,
): Submission[] {
  return db.submissions
    .filter((s) => s.workId === workId)
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
}

export function submissionsForVenue(
  db: AppDatabase,
  venueId: string,
): Submission[] {
  return db.submissions
    .filter((s) => s.venueId === venueId)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export function workById(db: AppDatabase, id: string): Work | undefined {
  return db.works.find((w) => w.id === id);
}

export interface DashboardAttention {
  kind:
    | "overdue"
    | "nearby"
    | "resubmit"
    | "todo"
    | "call";
  title: string;
  detail: string;
  href: string;
  urgency: Urgency | "提醒";
}

export function buildAttentionList(
  db: AppDatabase,
  today = todayISO(),
): DashboardAttention[] {
  const items: DashboardAttention[] = [];
  const { settings } = db;

  for (const sub of db.submissions) {
    const urgency = submissionUrgency(sub, settings, today);
    if (urgency === "超期") {
      items.push({
        kind: "overdue",
        title: `${sub.workName} · ${sub.venueName}`,
        detail: `已超过预计审稿期 ${Math.abs(daysUntilExpected(sub, today))} 天`,
        href: `/submissions/${sub.id}`,
        urgency: "超期",
      });
    } else if (urgency === "临近") {
      items.push({
        kind: "nearby",
        title: `${sub.workName} · ${sub.venueName}`,
        detail: `距预计结果还有 ${daysUntilExpected(sub, today)} 天`,
        href: `/submissions/${sub.id}`,
        urgency: "临近",
      });
    }
    if (
      sub.plannedResubmitAt &&
      ["拟转投", "已退稿", "需跟进", "暂缓"].includes(sub.status)
    ) {
      const left = daysBetween(today, sub.plannedResubmitAt);
      if (left <= settings.nearbyDeadlineDays) {
        items.push({
          kind: "resubmit",
          title: `${sub.workName} 拟转投`,
          detail:
            left < 0
              ? `转投日期已过 ${Math.abs(left)} 天（${sub.plannedResubmitAt}）`
              : `计划于 ${sub.plannedResubmitAt} 转投（还有 ${left} 天）`,
          href: `/submissions/${sub.id}`,
          urgency: left < 0 ? "超期" : "临近",
        });
      }
    }
  }

  for (const todo of db.todos) {
    if (todo.status !== "待处理") continue;
    const left = todo.dueAt ? daysBetween(today, todo.dueAt) : null;
    const overdue = left !== null && left < 0;
    const nearby = left !== null && left <= settings.nearbyDeadlineDays;
    if (overdue || nearby || todo.priority === "高") {
      items.push({
        kind: "todo",
        title: todo.content,
        detail: todo.dueAt
          ? overdue
            ? `待办已过期 ${Math.abs(left!)} 天`
            : `截止日期 ${todo.dueAt}`
          : "高优先级待办",
        href: "/todos",
        urgency: overdue ? "超期" : nearby ? "临近" : "提醒",
      });
    }
  }

  const workGenres = new Set(db.works.map((w) => w.genre));
  for (const call of db.calls) {
    const derived = deriveCallStatus(call, settings, today);
    if (derived !== "即将截止" && derived !== "进行中") continue;
    const left = daysUntilDeadline(call.deadline, today);
    if (left === null || left < 0 || left > settings.callUpcomingDays) continue;
    const matchesWork = call.suitableGenres.some((g) => workGenres.has(g));
    items.push({
      kind: "call",
      title: call.name,
      detail: matchesWork
        ? `${left} 天后截止 · 与现有作品体裁相符`
        : `${left} 天后截止`,
      href: `/calls/${call.id}`,
      urgency: left <= 3 ? "临近" : "提醒",
    });
  }

  const order: Record<DashboardAttention["urgency"], number> = {
    超期: 0,
    临近: 1,
    提醒: 2,
    正常: 3,
  };
  return items.sort((a, b) => order[a.urgency] - order[b.urgency]);
}

export interface StatsSummary {
  workCount: number;
  inReviewCount: number;
  pendingCount: number;
  monthSubmissions: number;
  acceptedCount: number;
  publishedCount: number;
  totalSubmissions: number;
  rejectedCount: number;
  withdrawnCount: number;
  acceptanceRate: number | null;
}

export function computeStats(
  db: AppDatabase,
  today = todayISO(),
): StatsSummary {
  const month = today.slice(0, 7);
  const inReview = db.submissions.filter((s) =>
    IN_FLIGHT_STATUSES.includes(s.status),
  );
  const pendingTodos = db.todos.filter((s) => s.status === "待处理").length;
  const followUps = db.submissions.filter((s) => s.status === "需跟进").length;
  const overdue = inReview.filter((s) => isOverdue(s, db.settings, today)).length;
  const accepted = db.submissions.filter((s) => s.status === "已录用").length;
  const published = db.submissions.filter((s) => s.status === "已发表").length;
  const rejected = db.submissions.filter((s) => s.status === "已退稿").length;
  const withdrawn = db.submissions.filter((s) => s.status === "已撤稿").length;
  const decided = accepted + rejected + published;
  return {
    workCount: db.works.length,
    inReviewCount: inReview.length,
    pendingCount: pendingTodos + followUps + overdue,
    monthSubmissions: db.submissions.filter((s) =>
      s.submittedAt.startsWith(month),
    ).length,
    acceptedCount: accepted,
    publishedCount: published,
    totalSubmissions: db.submissions.length,
    rejectedCount: rejected,
    withdrawnCount: withdrawn,
    acceptanceRate: decided === 0 ? null : accepted / decided,
  };
}
