import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { ModerationQueue } from "@/components/moderation/ModerationQueue";
import { MOD_NAV } from "@/lib/nav";

export default function ModerationPage() {
  return (
    <WithSidebar aside={<Sidebar title="Модерация" items={MOD_NAV} />}>
      <ModerationQueue />
    </WithSidebar>
  );
}
