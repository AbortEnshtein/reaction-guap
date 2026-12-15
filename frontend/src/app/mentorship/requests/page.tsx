import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { RequestsBoard } from "@/components/mentorship/RequestsBoard";
import { MENTOR_NAV } from "@/lib/nav";

export default function MentorRequestsPage() {
  return (
    <WithSidebar aside={<Sidebar title="Менторство" items={MENTOR_NAV} />}>
      <RequestsBoard />
    </WithSidebar>
  );
}
