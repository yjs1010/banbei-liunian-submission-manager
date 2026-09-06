import type { AppDatabase } from "@/lib/types";

export interface SearchHit {
  type: "work" | "venue" | "submission" | "call" | "todo";
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

function match(haystack: string, q: string): boolean {
  return haystack.toLowerCase().includes(q.toLowerCase());
}

export function searchAll(db: AppDatabase, query: string): SearchHit[] {
  const q = query.trim();
  if (!q) return [];
  const hits: SearchHit[] = [];
  const seenWork = new Set<string>();

  for (const w of db.works) {
    const blob = [w.name, w.penName, w.genre, w.synopsis, w.notes, w.tags.join(" "), w.localPath].join(" ");
    if (match(blob, q)) {
      seenWork.add(w.id);
      hits.push({
        type: "work",
        id: w.id,
        title: w.name,
        subtitle: `${w.genre} · ${w.penName || "未填笔名"} · ${w.status}`,
        href: `/works/${w.id}`,
      });
    }
  }

  for (const v of db.venues) {
    const blob = [
      v.name,
      v.organizer,
      v.type,
      v.positioning,
      v.email,
      v.wechatAccount,
      v.notes,
      v.source,
      v.onlineUrl,
    ].join(" ");
    if (match(blob, q)) {
      hits.push({
        type: "venue",
        id: v.id,
        title: v.name,
        subtitle: `${v.type} · ${v.organizer || "主办方未填"}`,
        href: `/venues/${v.id}`,
      });
    }
  }

  for (const s of db.submissions) {
    const blob = [
      s.workName,
      s.venueName,
      s.status,
      s.type,
      s.method,
      s.notes,
      s.editorFeedback,
      s.fee,
    ].join(" ");
    if (match(blob, q)) {
      hits.push({
        type: "submission",
        id: s.id,
        title: `${s.workName} → ${s.venueName}`,
        subtitle: `${s.status} · ${s.submittedAt} · ${s.type}`,
        href: `/submissions/${s.id}`,
      });
      if (!seenWork.has(s.workId)) {
        const w = db.works.find((x) => x.id === s.workId);
        if (w) {
          seenWork.add(w.id);
          hits.push({
            type: "work",
            id: w.id,
            title: w.name,
            subtitle: `投给 ${s.venueName} · ${w.genre} · ${w.status}`,
            href: `/works/${w.id}`,
          });
        }
      }
    }
  }

  for (const c of db.calls) {
    const blob = [c.name, c.organizer, c.theme, c.source, c.notes, c.type].join(" ");
    if (match(blob, q)) {
      hits.push({
        type: "call",
        id: c.id,
        title: c.name,
        subtitle: `${c.organizer} · ${c.deadline ?? "无截止日期"}`,
        href: `/calls/${c.id}`,
      });
    }
  }

  for (const t of db.todos) {
    const blob = [t.content, t.notes, t.priority, t.status].join(" ");
    if (match(blob, q)) {
      hits.push({
        type: "todo",
        id: t.id,
        title: t.content,
        subtitle: `${t.priority} · ${t.status}`,
        href: "/todos",
      });
    }
  }

  return hits;
}

export const HIT_TYPE_LABEL: Record<SearchHit["type"], string> = {
  work: "作品",
  venue: "期刊/平台",
  submission: "投稿",
  call: "征稿",
  todo: "待办",
};
