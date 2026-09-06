/**
 * 系统模块注册表。
 * V0.1 只启用「投稿管理」。医学科普、小说工程仅预留，不开发、不出现在主导航。
 */
export const APP_MODULES = [
  {
    id: "submissions",
    name: "投稿管理",
    enabled: true,
    description: "作品、投稿、期刊与征稿",
  },
  {
    id: "medical",
    name: "医学科普生产台",
    enabled: false,
    description: "预留模块，V0.1 不开发",
  },
  {
    id: "novel",
    name: "小说工程管理器",
    enabled: false,
    description: "预留模块，V0.1 不开发",
  },
] as const;

export type ModuleId = (typeof APP_MODULES)[number]["id"];
