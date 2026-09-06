"use client";

import { use } from "react";
import { CallForm } from "@/components/forms/call-form";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

export default function EditCallPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated } = useData();
  const call = db.calls.find((c) => c.id === id);
  if (!hydrated) return <LoadingScreen />;
  if (!call) {
    return (
      <EmptyState title="未找到征稿" description="" actionHref="/calls" actionLabel="返回" />
    );
  }
  return (
    <div>
      <PageHeader title={`编辑：${call.name}`} />
      <CallForm initial={call} />
    </div>
  );
}
