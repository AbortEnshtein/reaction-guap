import type { Metadata } from "next";
import { Inter, Kelly_Slab, Unbounded } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { Header } from "@/components/Header";
import { SpaceBackground } from "@/components/layout/SpaceBackground";
import "./globals.css";

// Шрифты из макета. next/font скачивает их при сборке и раздаёт со своего домена.
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin", "cyrillic"] });
const kelly = Kelly_Slab({ variable: "--font-kelly", subsets: ["latin", "cyrillic"], weight: "400" });

export const metadata: Metadata = {
  title: "Реакция.ГУАП",
  description: "Видео, материалы и менторство по химии — с ИИ-модерацией роликов",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${inter.variable} ${unbounded.variable} ${kelly.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SpaceBackground />
        <AuthProvider>
          <Header />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
