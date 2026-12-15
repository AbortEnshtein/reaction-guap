import { Suspense } from "react";
import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { ReviewVideo } from "@/components/moderation/ReviewVideo";
import { Loading } from "@/components/ui/Loading";
import { MOD_NAV } from "@/lib/nav";

export default function ReviewPage() {
  return (
    <WithSidebar aside={<Sidebar title="Модерация" items={MOD_NAV} />}>
      {/* id из URL известен только во время запроса — нужен Suspense (требование cacheComponents) */}
      <Suspense fallback={<Loading />}>
        <ReviewVideo />
      </Suspense>
    </WithSidebar>
  );
}
