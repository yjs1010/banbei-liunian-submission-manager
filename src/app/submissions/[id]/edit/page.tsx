"use client";

import { use } from "react";
import { SubmissionForm } from "@/components/forms/submission-form";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

export default function EditSubmissionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated } = useData();
  const sub = db.submissions.find((s) => s.id === id);
  if (!hydrated) return <LoadingScreen />;
  if (!sub) {
    return (
      <EmptyState
        title="未找到投稿记录"
        description="无法编辑。"
        actionHref="/submissions"
        actionLabel="返回"
      />
    );
  }
  return (
    <div>
      <PageHeader title="编辑投稿记录" />
      <SubmissionForm initial={sub} />
    </div>
  );
}
