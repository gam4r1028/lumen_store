import {
  Activity,
  Gamepad2,
  GraduationCap,
  Image as ImageIcon,
  ListChecks,
  MessageCircle,
  Music2,
  Plane,
  Shapes,
  ShoppingBag,
  Sparkles,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  'list-checks': ListChecks,
  wallet: Wallet,
  'gamepad-2': Gamepad2,
  image: ImageIcon,
  wrench: Wrench,
  'message-circle': MessageCircle,
  'music-2': Music2,
  plane: Plane,
  'shopping-bag': ShoppingBag,
  'graduation-cap': GraduationCap,
  activity: Activity,
};

interface CategoryGlyphProps {
  name: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** Иконка категории по имени из данных; неизвестные значения получают нейтральный глиф. */
export function CategoryGlyph({ name, size = 20, strokeWidth = 2.1, className }: CategoryGlyphProps) {
  const Icon = ICONS[name] ?? Shapes;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}

export function getCategoryIcon(name: string): LucideIcon {
  return ICONS[name] ?? Shapes;
}
