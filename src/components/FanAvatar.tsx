import { UserRound } from "lucide-react";
import { avatarTone } from "@/lib/avatar-tone";
import { cn } from "@/lib/utils";

const TONES = ["bg-leaf", "bg-sun", "bg-sky", "bg-rose", "bg-grape", "bg-coral"] as const;

/** A fan's coloured circle: the same colour every time for the same fan. */
export function FanAvatar({ seed, nickname, className }: { seed: string; nickname: string | null; className?: string }) {
  const tone = TONES[avatarTone(seed, TONES.length)] ?? TONES[0];
  const initial = nickname ? Array.from(nickname)[0] : undefined;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-12 shrink-0 items-center justify-center rounded-full font-display text-lg font-bold text-primary-foreground",
        tone,
        className,
      )}
    >
      {initial ? initial.toUpperCase() : <UserRound className="size-[55%]" strokeWidth={1.75} />}
    </span>
  );
}
