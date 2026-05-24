import { DashboardShell } from "@/components/DashboardShell";
import { FormPageSkeleton } from "@/components/PageSkeleton";

export default function StockRecordLoading() {
  return (
    <DashboardShell pageTitle="Loading..." backHref="/">
      <FormPageSkeleton />
    </DashboardShell>
  );
}
