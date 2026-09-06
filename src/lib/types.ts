/**
 * 半杯流年工作台 · 投稿管理数据模型（V0.1）
 *
 * 按「表」组织，每条记录含 id / createdAt / updatedAt，便于日后迁移到 SQLite：
 *   works, work_versions, submissions, venues, calls, todos, settings(单行)
 *
 * 外键：
 *   work_versions.workId -> works.id
 *   submissions.workId   -> works.id
 *   submissions.venueId  -> venues.id
 *   submissions.callId   -> calls.id (可选)
 *   todos.targetType + targetId 多态关联
 *
 * 投稿记录上同时保存 workName / venueName 快照，避免期刊更名后历史不可读。
 */

export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = "banbei-liunian-workbench-v1";
export const APP_NAME = "半杯流年工作台";
export const APP_VERSION = "0.1.0";

export const WORK_GENRES = [
  "短篇小说",
  "中篇小说",
  "长篇小说",
  "散文",
  "诗歌",
  "非虚构",
  "网文",
  "知乎回答",
  "盐言故事",
  "公众号文章",
  "其他",
] as const;
export type WorkGenre = (typeof WORK_GENRES)[number];

export const CREATION_TYPES = [
  "纸媒文学",
  "网文",
  "知乎/盐言",
  "公众号",
  "出版",
  "征文",
  "其他",
] as const;
export type CreationType = (typeof CREATION_TYPES)[number];

export const WORK_STATUSES = [
  "构思中",
  "写作中",
  "已完成",
  "投稿中",
  "已发表",
  "搁置",
] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

export const SUBMISSION_STATUSES = [
  "准备投稿",
  "已投稿",
  "审稿中",
  "需跟进",
  "拟转投",
  "已退稿",
  "已录用",
  "已发表",
  "已撤稿",
  "暂缓",
] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const SUBMISSION_METHODS = [
  "邮箱",
  "在线投稿系统",
  "微信公众号",
  "平台后台",
  "编辑直投",
  "其他",
] as const;
export type SubmissionMethod = (typeof SUBMISSION_METHODS)[number];

export const SUBMISSION_TYPES = [
  "纸媒首投",
  "转投",
  "征文",
  "平台投稿",
  "出版投稿",
  "其他",
] as const;
export type SubmissionType = (typeof SUBMISSION_TYPES)[number];

export const VENUE_TYPES = [
  "文学期刊",
  "报纸副刊",
  "网文平台",
  "内容平台",
  "出版社",
  "征文主办方",
  "其他",
] as const;
export type VenueType = (typeof VENUE_TYPES)[number];

export const CALL_TYPES = [
  "征文比赛",
  "主题征稿",
  "期刊常设征稿",
  "平台征稿",
  "出版征稿",
  "其他",
] as const;
export type CallType = (typeof CALL_TYPES)[number];

export const CALL_STATUSES = [
  "未开始",
  "进行中",
  "即将截止",
  "已截止",
  "已投稿",
  "已取消",
] as const;
export type CallStatus = (typeof CALL_STATUSES)[number];

export const TODO_PRIORITIES = ["高", "中", "低"] as const;
export type TodoPriority = (typeof TODO_PRIORITIES)[number];

export const TODO_STATUSES = ["待处理", "已完成", "取消"] as const;
export type TodoStatus = (typeof TODO_STATUSES)[number];

export const TODO_TARGET_TYPES = [
  "work",
  "submission",
  "venue",
  "call",
  "none",
] as const;
export type TodoTargetType = (typeof TODO_TARGET_TYPES)[number];

export type Urgency = "正常" | "临近" | "超期";

export interface Settings {
  defaultPenName: string;
  nearbyDeadlineDays: number;
  callUpcomingDays: number;
}

export interface Work {
  id: string;
  name: string;
  genre: WorkGenre;
  creationType: CreationType;
  wordCount: number | null;
  completedAt: string | null;
  currentVersion: string;
  status: WorkStatus;
  penName: string;
  synopsis: string;
  notes: string;
  localPath: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isSample: boolean;
}

export interface WorkVersion {
  id: string;
  workId: string;
  version: string;
  note: string;
  wordCount: number | null;
  recordedAt: string;
  isSample: boolean;
}

export interface Submission {
  id: string;
  workId: string;
  workName: string;
  venueId: string;
  venueName: string;
  callId: string | null;
  type: SubmissionType;
  submittedAt: string;
  method: SubmissionMethod;
  manuscriptVersion: string;
  expectedReviewDays: number;
  expectedResultAt: string | null;
  status: SubmissionStatus;
  resultAt: string | null;
  fee: string;
  editorFeedback: string;
  notes: string;
  plannedResubmitAt: string | null;
  createdAt: string;
  updatedAt: string;
  isSample: boolean;
}

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  organizer: string;
  positioning: string;
  suitableGenres: WorkGenre[];
  wordCountRequirement: string;
  submissionMethod: string;
  email: string;
  onlineUrl: string;
  wechatAccount: string;
  expectedReviewDays: number | null;
  allowsSimultaneous: boolean | null;
  rejectionRules: string;
  feeInfo: string;
  lastVerifiedAt: string | null;
  source: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  isSample: boolean;
}

export interface CallForSubmission {
  id: string;
  name: string;
  organizer: string;
  type: CallType;
  startAt: string | null;
  deadline: string | null;
  suitableGenres: WorkGenre[];
  wordCountRequirement: string;
  theme: string;
  prize: string;
  submissionMethod: string;
  source: string;
  verifiedAt: string | null;
  status: CallStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  isSample: boolean;
}

export interface TodoItem {
  id: string;
  content: string;
  targetType: TodoTargetType;
  targetId: string | null;
  dueAt: string | null;
  priority: TodoPriority;
  status: TodoStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  isSample: boolean;
}

export interface AppDatabase {
  schemaVersion: number;
  app: typeof APP_NAME;
  settings: Settings;
  works: Work[];
  versions: WorkVersion[];
  submissions: Submission[];
  venues: Venue[];
  calls: CallForSubmission[];
  todos: TodoItem[];
}

export const DEFAULT_SETTINGS: Settings = {
  defaultPenName: "",
  nearbyDeadlineDays: 7,
  callUpcomingDays: 14,
};
