import { useId, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useT } from "@/lib/i18n";

/** Asked once per device before a fan starts: they tick that they are 18 or older. */
export function AgeConfirm({ open, onConfirm, onCancel }: { open: boolean; onConfirm: () => void; onCancel: () => void }) {
  const { t } = useT();
  const [ticked, setTicked] = useState(false);
  const boxId = useId();
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <AlertDialogContent className="max-w-[22rem] rounded-3xl border-border bg-card">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-base font-bold">{t.ageTitle}</AlertDialogTitle>
          <AlertDialogDescription className="sr-only">{t.ageTitle}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-2xl bg-tint p-4">
          <Checkbox
            id={boxId}
            checked={ticked}
            onCheckedChange={(value) => setTicked(value === true)}
            className="mt-0.5 size-5 rounded-md bg-card"
          />
          <label htmlFor={boxId} className="text-start text-sm leading-relaxed text-foreground/90">
            {t.ageText}
          </label>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 rounded-2xl border-border bg-transparent">{t.cancel}</AlertDialogCancel>
          <AlertDialogAction className="h-11 rounded-2xl" disabled={!ticked} onClick={onConfirm}>
            {t.ageContinue}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
