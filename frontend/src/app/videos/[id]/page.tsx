import { Suspense } from "react";
import { VideoStatusCard } from "@/components/VideoStatusCard";
import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { Loading } from "@/components/ui/Loading";
import { VIDEO_NAV } from "@/lib/nav";

export default function VideoPage() {
  return (
    <WithSidebar aside={<Sidebar title="Видео" items={VIDEO_NAV} />}>
      {/* id из URL известен только во время запроса — нужен Suspense (требование cacheComponents) */}
      <Suspense fallback={<Loading />}>
        <VideoStatusCard />
      </Suspense>
    </WithSidebar>
  );
}
