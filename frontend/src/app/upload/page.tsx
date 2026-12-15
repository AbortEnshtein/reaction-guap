import { RequireAuth } from "@/components/RequireAuth";
import { VideoUploader } from "@/components/VideoUploader";
import { Sidebar, WithSidebar } from "@/components/layout/SideNav";
import { VIDEO_NAV } from "@/lib/nav";

export default function UploadPage() {
  return (
    <WithSidebar aside={<Sidebar title="Видео" items={VIDEO_NAV} />}>
      <RequireAuth what="загружать видео">
        <VideoUploader />
      </RequireAuth>
    </WithSidebar>
  );
}
