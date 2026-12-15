import { Suspense } from "react";
import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { Loading } from "@/components/ui/Loading";
import { MentorGate } from "@/components/mentorship/MentorGate";
import { NewRequestForm } from "@/components/mentorship/NewRequestForm";
import { MENTOR_NAV } from "@/lib/nav";

export default function Page() {
  return (
    <WithSidebar aside={<Sidebar title="Менторство" items={MENTOR_NAV} />}>
      <MentorGate>
        {/* предвыбор с главной читается из адреса (useSearchParams) — с cacheComponents нужен Suspense */}
        <Suspense fallback={<Loading />}>
          <NewRequestForm />
        </Suspense>
      </MentorGate>
    </WithSidebar>
  );
}
