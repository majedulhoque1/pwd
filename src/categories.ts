/** Work-chapter derived from the PWD item number's leading integer.
 *  We color + icon by chapter number (accurate), without inventing official titles. */
import {
  Layers, Shovel, Blocks, Grid3x3, SquareStack, Hammer,
  PaintBucket, Zap, Droplet, Ruler, Package, type LucideIcon,
} from "lucide-react";

const PALETTE = [
  "#0f766e", "#b45309", "#1d4ed8", "#be123c", "#6d28d9", "#15803d",
  "#c2410c", "#0e7490", "#a21caf", "#4d7c0f", "#b91c1c", "#4338ca",
];
// a few recognisable chapters get a thematic icon; the rest cycle through neutral marks
const ICONS: Record<number, LucideIcon> = {
  1: Ruler, 2: Shovel, 3: Blocks, 4: Blocks, 5: Grid3x3, 6: Grid3x3,
  7: SquareStack, 8: Hammer, 9: Droplet, 10: Hammer, 11: Package,
  26: SquareStack, 27: Zap, 28: Droplet, 30: Zap, 31: Droplet, 32: PaintBucket,
};

export function chapterOf(itemNo: string): number {
  const m = /^0*(\d+)/.exec(itemNo || "");
  return m ? parseInt(m[1], 10) : 0;
}
export function chapterColor(itemNo: string): string {
  const ch = chapterOf(itemNo);
  return PALETTE[(Math.max(1, ch) - 1) % PALETTE.length];
}
export function chapterIcon(itemNo: string): LucideIcon {
  return ICONS[chapterOf(itemNo)] ?? Layers;
}
export const chapterLabel = (itemNo: string) => {
  const ch = chapterOf(itemNo);
  return ch ? `Ch ${String(ch).padStart(2, "0")}` : "—";
};
