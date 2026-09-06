import type { AppDatabase, Submission, Venue, Work } from "@/lib/types";

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function toCSV(
  headers: string[],
  rows: string[][],
): string {
  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map((c) => csvEscape(c ?? "")).join(",")),
  ];
  return `\uFEFF${lines.join("\n")}`;
}

export function worksToCSV(works: Work[]): string {
  return toCSV(
    [
      "作品名称",
      "体裁",
      "创作类型",
      "字数",
      "完成日期",
      "当前版本",
      "当前状态",
      "笔名",
      "标签",
      "作品简介",
      "备注",
      "本地文件位置",
      "创建时间",
      "最后修改时间",
      "是否示例",
    ],
    works.map((w) => [
      w.name,
      w.genre,
      w.creationType,
      w.wordCount == null ? "" : String(w.wordCount),
      w.completedAt ?? "",
      w.currentVersion,
      w.status,
      w.penName,
      w.tags.join("；"),
      w.synopsis,
      w.notes,
      w.localPath,
      w.createdAt,
      w.updatedAt,
      w.isSample ? "是" : "否",
    ]),
  );
}

export function submissionsToCSV(submissions: Submission[]): string {
  return toCSV(
    [
      "作品",
      "投稿对象",
      "投稿类型",
      "投稿日期",
      "投稿方式",
      "使用版本",
      "预计审稿天数",
      "预计结果日期",
      "当前状态",
      "实际结果日期",
      "稿费/奖金",
      "编辑反馈",
      "备注",
      "计划转投日期",
      "是否示例",
    ],
    submissions.map((s) => [
      s.workName,
      s.venueName,
      s.type,
      s.submittedAt,
      s.method,
      s.manuscriptVersion,
      String(s.expectedReviewDays),
      s.expectedResultAt ?? "",
      s.status,
      s.resultAt ?? "",
      s.fee,
      s.editorFeedback,
      s.notes,
      s.plannedResubmitAt ?? "",
      s.isSample ? "是" : "否",
    ]),
  );
}

export function venuesToCSV(venues: Venue[]): string {
  return toCSV(
    [
      "名称",
      "类型",
      "主办方",
      "级别/定位",
      "适合体裁",
      "字数要求",
      "投稿方式",
      "投稿邮箱",
      "在线投稿地址",
      "微信公众号",
      "预计审稿周期",
      "是否允许一稿多投",
      "退稿/转投规则",
      "稿费信息",
      "最近核验日期",
      "信息来源",
      "备注",
      "是否示例",
    ],
    venues.map((v) => [
      v.name,
      v.type,
      v.organizer,
      v.positioning,
      v.suitableGenres.join("；"),
      v.wordCountRequirement,
      v.submissionMethod,
      v.email,
      v.onlineUrl,
      v.wechatAccount,
      v.expectedReviewDays == null ? "" : String(v.expectedReviewDays),
      v.allowsSimultaneous == null ? "" : v.allowsSimultaneous ? "是" : "否",
      v.rejectionRules,
      v.feeInfo,
      v.lastVerifiedAt ?? "",
      v.source,
      v.notes,
      v.isSample ? "是" : "否",
    ]),
  );
}

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportWorksCSV(db: AppDatabase) {
  downloadText("作品列表.csv", worksToCSV(db.works), "text/csv;charset=utf-8");
}

export function exportSubmissionsCSV(db: AppDatabase) {
  downloadText(
    "投稿记录.csv",
    submissionsToCSV(db.submissions),
    "text/csv;charset=utf-8",
  );
}

export function exportVenuesCSV(db: AppDatabase) {
  downloadText(
    "期刊与平台.csv",
    venuesToCSV(db.venues),
    "text/csv;charset=utf-8",
  );
}
