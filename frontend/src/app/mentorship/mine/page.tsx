import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { MentorGate } from "@/components/mentorship/MentorGate";
import { MyRequests } from "@/components/mentorship/MyRequests";
import { MENTOR_NAV } from "@/lib/nav";

export default function Page() {
  return (
    <WithSidebar aside={<Sidebar title="Менторство" items={MENTOR_NAV} />}>
      <MentorGate>
        <MyRequests />
      </MentorGate>
    </WithSidebar>
  );
}
