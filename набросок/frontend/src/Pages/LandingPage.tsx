import Link from "next/link";

import BlockExamples from "@/src/Components/BlockExamples";
import StarNoise from "@/src/Components/StarNoise";

import styles from "./LandingPage.module.css";

export default function LandingPage() {
  return (
    <main className={`${styles.root} flex w-full flex-1 flex-col text-zinc-50`}>
      <StarNoise className={styles.noise} />
      <section
        className={`${styles.screen} flex flex-col items-center justify-center px-4`}
      >
        <Link
          href="/videos"
          className="rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Перейти к видео
        </Link>
      </section>
      <section className={styles.screen}>
        <BlockExamples />
      </section>
      <section className={styles.screen} />
    </main>
  );
}
