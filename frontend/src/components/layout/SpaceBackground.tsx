import StarNoise from "@/components/StarNoise";

// Фон всех страниц: градиент-туманность из макета + звёздное зерно + созвездия-молекулы.
// fixed — фон не прокручивается вместе со страницей, как окно в космос.
export function SpaceBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-space-800">
      <div className="absolute inset-0 bg-[url(/design/space-bg.jpg)] bg-cover bg-center" />
      <StarNoise className="absolute inset-0 size-full opacity-70" />
      <div className="absolute inset-0 bg-[url(/design/constellations.svg)] bg-cover bg-top opacity-60" />
    </div>
  );
}
