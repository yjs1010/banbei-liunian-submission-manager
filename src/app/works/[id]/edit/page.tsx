"use client";

import { use } from "react";
import { WorkForm } from "@/components/forms/work-form";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

export default function EditWorkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated } = useData();
  const work = db.works.find((w) => w.id === id);
  if (!hydrated) return <LoadingScreen />;
  if (!work) {
    return (
      <EmptyState
        title="未找到作品"
        description="无法编辑。"
        actionHref="/works"
        actionLabel="返回作品库"
      />
    );
  }
  return (
    <div>
      <PageHeader title={`编辑：${work.name}`} />
      <WorkForm initial={work} />
    </div>
  );
}
