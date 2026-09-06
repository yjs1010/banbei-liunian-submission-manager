"use client";

import { use } from "react";
import { VenueForm } from "@/components/forms/venue-form";
import { EmptyState, LoadingScreen, PageHeader } from "@/components/page-header";
import { useData } from "@/lib/store";

export default function EditVenuePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { db, hydrated } = useData();
  const venue = db.venues.find((v) => v.id === id);
  if (!hydrated) return <LoadingScreen />;
  if (!venue) {
    return (
      <EmptyState title="未找到记录" description="无法编辑。" actionHref="/venues" actionLabel="返回" />
    );
  }
  return (
    <div>
      <PageHeader title={`编辑：${venue.name}`} />
      <VenueForm initial={venue} />
    </div>
  );
}
