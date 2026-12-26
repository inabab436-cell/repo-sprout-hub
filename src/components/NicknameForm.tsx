import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { setNickname } from "@/lib/fanly-store";
import { useT } from "@/lib/i18n";
import { NICKNAME_MAX, cleanNickname, nicknameOk } from "@/lib/nickname";
import { cn } from "@/lib/utils";

/** Lets a fan choose the name other fans see. Give it a key of the saved name so it follows it. */
export function NicknameForm({ saved, className }: { saved: string | null; className?: string }) {
  const { t } = useT();
  const [value, setValue] = useState(saved ?? "");
  const [busy, setBusy] = useState(false);
  const clean = cleanNickname(value);
  const unchanged = clean === (saved ?? "");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || unchanged) return;
    if (!nicknameOk(clean)) {
      toast(t.nicknameInvalid);
      return;
    }
    setBusy(true);
    setNickname(clean)
      .then(() => toast(t.nicknameSaved))
      .catch(() => toast(t.actionError))
      .finally(() => setBusy(false));
  }

  return (
    <form onSubmit={submit} className={cn("rounded-3xl border bg-card p-4", className)}>
      <label htmlFor="nickname" className="block text-[0.8125rem] font-bold">
        {t.nickname}
      </label>
      <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <input
          id="nickname"
          value={value}
          maxLength={NICKNAME_MAX}
          autoComplete="off"
          placeholder={t.nicknamePlaceholder}
          onChange={(e) => setValue(e.target.value)}
          className="h-11 min-w-0 rounded-2xl bg-secondary px-4 text-[0.9375rem] outline-hidden placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={busy || unchanged}
          className="inline-flex h-11 shrink-0 items-center rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground transition active:scale-[0.98] disabled:bg-secondary disabled:font-medium disabled:text-muted-foreground"
        >
          {t.nicknameSave}
        </button>
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{t.nicknameHint}</p>
    </form>
  );
}
