import { PageHeader } from "@/src/components/page-header";
import { SpecializationCareers } from "@/src/components/specialization-careers";

export default function CareersPage() {
  return (
    <div className="dark-theme">
      <PageHeader currentPage="careers" />
      <SpecializationCareers />
    </div>
  );
}
