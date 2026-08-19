import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";

export default function CategoryNav({ active, variant = "solid" }: { active?: string; variant?: "solid" | "overlay" }) {
  const isOverlay = variant === "overlay";
  const inactiveCls = isOverlay
    ? "bg-white/70 backdrop-blur-sm text-ink border-white/40 hover:bg-white/85 hover:-translate-y-0.5"
    : "bg-white text-ink border-line hover:border-teal hover:-translate-y-0.5";

  return (
    <div className="flex gap-2 overflow-x-auto pt-1.5 pb-2 scrollbar-thin">
      <Link
        href="/"
        className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold border transition-all duration-200 ${
          !active ? "bg-teal text-white border-teal scale-105" : inactiveCls
        }`}
      >
        الكل
      </Link>
      {CATEGORIES.map((c) => (
        <Link
          key={c.id}
          href={`/category/${c.id}`}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold border transition-all duration-200 ${
            active === c.id ? "bg-teal text-white border-teal scale-105" : inactiveCls
          }`}
        >
          {c.label}
        </Link>
      ))}
    </div>
  );
}
