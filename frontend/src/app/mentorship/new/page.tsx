import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { NewRequestForm } from "@/components/mentorship/NewRequestForm";
import { MENTOR_NAV } from "@/lib/nav";

export default function NewMentorRequestPage() {
  return (
    <WithSidebar aside={<Sidebar title="Менторство" items={MENTOR_NAV} />}>
      <NewRequestForm />
    </WithSidebar>
  );
}
