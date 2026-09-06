"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Field } from "@/components/field";
import { LoadingScreen, PageHeader } from "@/components/page-header";
import {
  exportSubmissionsCSV,
  exportVenuesCSV,
  exportWorksCSV,
} from "@/lib/csv";
import { APP_MODULES } from "@/lib/modules";
import { countSampleRecords } from "@/lib/seed";
import {
  buildBackup,
  isBackupFile,
  looksLikeDatabase,
  normalizeDatabase,
} from "@/lib/storage";
import { useData } from "@/lib/store";
import { STORAGE_KEY } from "@/lib/types";

export default function SettingsPage() {
  const {
    db,
    hydrated,
    updateSettings,
    replaceAll,
    clearSamples,
    restoreSamples,
  } = useData();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<unknown>(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [message, setMessage] = useState("");
  const sampleCount = countSampleRecords(db);

  if (!hydrated) return <LoadingScreen />;

  function exportJson() {
    const backup = buildBackup(db);
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `半杯流年工作台-备份-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isBackupFile(parsed) && !looksLikeDatabase(parsed)) {
          setMessage("文件格式无法识别。请使用本应用导出的 JSON 备份。");
          return;
        }
        setPendingImport(parsed);
        setImportOpen(true);
      } catch {
        setMessage("无法解析该 JSON 文件。");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="设置"
        description="数据保存在当前浏览器的本地存储中。请定期导出备份。"
      />

      {message ? (
        <p className="mb-6 rounded-md border bg-card px-3 py-2 text-sm">{message}</p>
      ) : null}

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">常用</h2>
        <div className="grid gap-4">
          <Field label="默认笔名">
            <Input
              value={db.settings.defaultPenName}
              onChange={(e) =>
                updateSettings({ defaultPenName: e.target.value })
              }
              placeholder="新建作品时自动填入"
            />
          </Field>
          <Field
            label="审稿「临近」天数"
            hint="距离预计结果日少于此天数时标记为临近"
          >
            <Input
              type="number"
              min={1}
              value={db.settings.nearbyDeadlineDays}
              onChange={(e) =>
                updateSettings({
                  nearbyDeadlineDays: Number(e.target.value) || 7,
                })
              }
            />
          </Field>
          <Field
            label="征稿「即将截止」天数"
            hint="距离截止日期少于此天数时，首页给予提醒"
          >
            <Input
              type="number"
              min={1}
              value={db.settings.callUpcomingDays}
              onChange={(e) =>
                updateSettings({
                  callUpcomingDays: Number(e.target.value) || 14,
                })
              }
            />
          </Field>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">备份与导出</h2>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          JSON 为完整备份，可再导入。CSV 便于用表格软件查看，不含全部字段关系。
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={exportJson}>导出全部数据（JSON）</Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            导入备份数据
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={onPickFile}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => exportWorksCSV(db)}>
            导出作品 CSV
          </Button>
          <Button variant="outline" onClick={() => exportSubmissionsCSV(db)}>
            导出投稿 CSV
          </Button>
          <Button variant="outline" onClick={() => exportVenuesCSV(db)}>
            导出期刊与平台 CSV
          </Button>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">示例数据</h2>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          当前有 {sampleCount} 条带「示例」标记的记录。清空后不会删除你自己录入的内容。
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setClearOpen(true)}>
            一键清空示例数据
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (sampleCount > 0) {
                setMessage("仍有示例数据，无需再次载入，以免重复。");
                return;
              }
              restoreSamples();
              setMessage("已重新载入示例数据。");
            }}
          >
            重新载入示例
          </Button>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="font-heading mb-3 text-lg">数据保存方式</h2>
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            V0.1 将全部数据保存在浏览器 <strong className="text-foreground">localStorage</strong>
            （键名 <code className="text-foreground">{STORAGE_KEY}</code>）。刷新页面不会丢失。
          </p>
          <p>
            Cloud Agent Preview 与日后部署到 Vercel 时，数据都在你正在使用的这台浏览器里，
            <strong className="text-foreground">不会同步到其他设备</strong>，更换浏览器或清理站点数据会丢失。
            请把 JSON 备份当作真正的存档。
          </p>
          <p>
            数据结构已按表划分（作品、版本、投稿、期刊、征稿、待办），以后可以迁到 SQLite 或本地文件数据库，而不必改业务含义。
          </p>
          <p>本系统不上传稿件正文，不连接邮箱、微信、知乎或任何外部账户。</p>
        </div>
      </section>

      <section>
        <h2 className="font-heading mb-3 text-lg">模块</h2>
        <ul className="divide-y rounded-xl border bg-card">
          {APP_MODULES.map((m) => (
            <li key={m.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span>
                {m.name}
                <span className="ml-2 text-muted-foreground">{m.description}</span>
              </span>
              <span className="text-xs text-muted-foreground">
                {m.enabled ? "已启用" : "预留"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <ConfirmDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        title="用备份覆盖当前数据？"
        description="导入将替换浏览器中的全部现有记录。请确认已导出当前数据，或你确实要恢复这份备份。"
        confirmLabel="覆盖导入"
        destructive
        onConfirm={() => {
          if (pendingImport) {
            const next = isBackupFile(pendingImport)
              ? pendingImport.data
              : pendingImport;
            replaceAll(normalizeDatabase(next));
            setMessage("已导入备份。");
          }
          setPendingImport(null);
        }}
      />
      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="清空全部示例数据？"
        description="只删除带「示例」标记的记录及其关联内容。你自己录入的数据会保留。"
        confirmLabel="清空示例"
        destructive
        onConfirm={() => {
          clearSamples();
          setMessage("示例数据已清空。");
        }}
      />
    </div>
  );
}
