import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { WipeVideos } from "@/components/WipeVideos";
import { MOD_NAV } from "@/lib/nav";

export default function AdminPage() {
  return (
    <WithSidebar aside={<Sidebar title="Модерация" items={MOD_NAV} />}>
      <div className="flex flex-col gap-5">
        <h2 className="heading-pill self-start text-xl">Инструменты для разработки</h2>
        <WipeVideos />
      </div>
    </WithSidebar>
  );
}
