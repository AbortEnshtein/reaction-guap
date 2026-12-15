import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { MentorGate } from "@/components/mentorship/MentorGate";
import { RequestsBoard } from "@/components/mentorship/RequestsBoard";
import { MENTOR_NAV } from "@/lib/nav";

export default function Page() {
  return (
    <WithSidebar aside={<Sidebar title="Менторство" items={MENTOR_NAV} />}>
      <MentorGate>
        <RequestsBoard />
      </MentorGate>
    </WithSidebar>
  );
}
