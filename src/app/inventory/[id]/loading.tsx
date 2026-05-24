import { DashboardShell } from "@/components/DashboardShell";
import { DetailPageSkeleton } from "@/components/PageSkeleton";

export default function ItemDetailLoading() {
  return (
    <DashboardShell pageTitle="Loading..." backHref="/">
      <DetailPageSkeleton />
    </DashboardShell>
  );
}
