"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect } from "@/components/field";
import { nowISO, todayISO } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { useData } from "@/lib/store";
import {
  CREATION_TYPES,
  WORK_GENRES,
  WORK_STATUSES,
  type Work,
} from "@/lib/types";

export function WorkForm({ initial }: { initial?: Work }) {
  const { db, upsertWork, upsertVersion } = useData();
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [genre, setGenre] = useState(initial?.genre ?? "短篇小说");
  const [creationType, setCreationType] = useState(
    initial?.creationType ?? "纸媒文学",
  );
  const [wordCount, setWordCount] = useState(
    initial?.wordCount == null ? "" : String(initial.wordCount),
  );
  const [completedAt, setCompletedAt] = useState(initial?.completedAt ?? "");
  const [currentVersion, setCurrentVersion] = useState(
    initial?.currentVersion ?? "v1.0",
  );
  const [status, setStatus] = useState(initial?.status ?? "已完成");
  const [penName, setPenName] = useState(
    initial?.penName ?? db.settings.defaultPenName,
  );
  const [synopsis, setSynopsis] = useState(initial?.synopsis ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [localPath, setLocalPath] = useState(initial?.localPath ?? "");
  const [tags, setTags] = useState(initial?.tags.join("，") ?? "");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("请填写作品名称。");
      return;
    }
    const ts = nowISO();
    const work: Work = {
      id: initial?.id ?? createId("work"),
      name: name.trim(),
      genre,
      creationType,
      wordCount: wordCount.trim() === "" ? null : Number(wordCount),
      completedAt: completedAt || null,
      currentVersion: currentVersion.trim() || "v1.0",
      status,
      penName: penName.trim(),
      synopsis,
      notes,
      localPath,
      tags: tags
        .split(/[,，;；]/)
        .map((t) => t.trim())
        .filter(Boolean),
      createdAt: initial?.createdAt ?? ts,
      updatedAt: ts,
      isSample: initial?.isSample ?? false,
    };
    upsertWork(work);
    if (!initial) {
      upsertVersion({
        id: createId("ver"),
        workId: work.id,
        version: work.currentVersion,
        note: "创建作品时的初始版本",
        wordCount: work.wordCount,
        recordedAt: todayISO(),
        isSample: false,
      });
    }
    router.push(`/works/${work.id}`);
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-5">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="作品名称" className="sm:col-span-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="体裁">
          <NativeSelect
            value={genre}
            onChange={(e) => setGenre(e.target.value as Work["genre"])}
          >
            {WORK_GENRES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="创作类型">
          <NativeSelect
            value={creationType}
            onChange={(e) =>
              setCreationType(e.target.value as Work["creationType"])
            }
          >
            {CREATION_TYPES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="字数">
          <Input
            type="number"
            min={0}
            value={wordCount}
            onChange={(e) => setWordCount(e.target.value)}
          />
        </Field>
        <Field label="完成日期">
          <Input
            type="date"
            value={completedAt}
            onChange={(e) => setCompletedAt(e.target.value)}
          />
        </Field>
        <Field label="当前版本">
          <Input
            value={currentVersion}
            onChange={(e) => setCurrentVersion(e.target.value)}
          />
        </Field>
        <Field label="当前状态">
          <NativeSelect
            value={status}
            onChange={(e) => setStatus(e.target.value as Work["status"])}
          >
            {WORK_STATUSES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="笔名">
          <Input value={penName} onChange={(e) => setPenName(e.target.value)} />
        </Field>
        <Field label="标签" hint="用逗号分隔">
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="例如：示例，短篇"
          />
        </Field>
        <Field
          label="本地文件位置"
          hint="只保存路径文字，不会读取本机文件"
          className="sm:col-span-2"
        >
          <Input
            value={localPath}
            onChange={(e) => setLocalPath(e.target.value)}
            placeholder="/Users/…/文稿/篇名.docx"
          />
        </Field>
        <Field label="作品简介" className="sm:col-span-2">
          <Textarea
            value={synopsis}
            onChange={(e) => setSynopsis(e.target.value)}
            rows={4}
          />
        </Field>
        <Field label="备注" className="sm:col-span-2">
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </Field>
      </div>
      <div className="flex gap-2">
        <Button type="submit">{initial ? "保存" : "创建作品"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  );
}
