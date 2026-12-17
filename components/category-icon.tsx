import { Baby, Bike, BookOpen, Car, CookingPot, Dumbbell, Gamepad2, Gift, Laptop, Music, Package, Shirt, ShoppingBag, Smartphone, Sofa, Tv, Watch, Wrench, type LucideIcon } from "lucide-react";

/** The API sends an icon key per category (see shared CATEGORY_ICONS); each client maps it to its own icon set. */
const ICONS: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  laptop: Laptop,
  sofa: Sofa,
  shirt: Shirt,
  "shopping-bag": ShoppingBag,
  car: Car,
  "cooking-pot": CookingPot,
  "book-open": BookOpen,
  dumbbell: Dumbbell,
  baby: Baby,
  wrench: Wrench,
  package: Package,
  tv: Tv,
  gamepad: Gamepad2,
  music: Music,
  bike: Bike,
  watch: Watch,
  gift: Gift,
};

export const categoryIcon = (key: string | null | undefined): LucideIcon => (key && ICONS[key]) || Package;
