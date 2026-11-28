import { cn } from "@/lib/utils";
import type { Finish } from "@/lib/schema";

/** Round finish dot with optional metallic sheen; mirrors the Typst catalog finish dots. */
export function FinishDot({ finish, size = 16, className }: { finish: Finish; size?: number; className?: string }) {
  return (
    <span
      title={finish.label}
      aria-label={finish.label}
      role="img"
      className={cn("inline-block shrink-0 rounded-full ring-1 ring-black/10", className)}
      style={{
        width: size,
        height: size,
        background: finish.sheen
          ? `linear-gradient(135deg, #ffffff66 0%, transparent 45%), ${finish.hex}`
          : finish.hex,
      }}
    />
  );
}

export function FinishList({ finishes, max = 6 }: { finishes: Finish[]; max?: number }) {
  if (!finishes.length) return null;
  return (
    <div className="flex items-center gap-1.5">
      {finishes.slice(0, max).map((f) => (
        <FinishDot key={f.id} finish={f} size={12} />
      ))}
      {finishes.length > max && <span className="text-xs text-muted-foreground">+{finishes.length - max}</span>}
    </div>
  );
}
