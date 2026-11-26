import {
  Brain,
  Code2,
  Database,
  Globe,
  Layers,
  LayoutDashboard,
  MousePointerClick,
  Plug,
  Rocket,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Code2,
  Server,
  Database,
  Plug,
  Brain,
  Rocket,
  Wrench,
  Layers,
  Globe,
  MousePointerClick,
  LayoutDashboard,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
};

export function getIcon(name: string): LucideIcon {
  return icons[name] ?? Code2;
}
