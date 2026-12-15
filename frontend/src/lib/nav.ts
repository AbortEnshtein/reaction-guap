import type { NavItem } from "@/components/layout/SideNav";

// Пункты левого меню по разделам (как в сайдбарах макета)
export const VIDEO_NAV: NavItem[] = [
  { href: "/upload", label: "Загрузка", icon: "upload" },
  { href: "/soon/catalog", label: "Каталог", icon: "antenna", badge: "скоро" },
  { href: "/soon/hub", label: "Хаб", icon: "play", badge: "скоро" },
];

export const MENTOR_NAV: NavItem[] = [
  { href: "/mentorship", label: "Выбор действия", icon: "play" },
  { href: "/mentorship/requests", label: "Заявки", icon: "crown" },
  { href: "/mentorship/new", label: "Новая заявка", icon: "folder" },
  { href: "/mentorship/mine", label: "Мои заявки", icon: "calendar" },
];

export const MOD_NAV: NavItem[] = [
  { href: "/moderation", label: "Очередь", icon: "shield" },
  { href: "/admin", label: "Служебное", icon: "wrench" },
];
