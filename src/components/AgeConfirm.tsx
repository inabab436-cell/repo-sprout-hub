import { useId, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { primaryButton } from "@/components/Screen";
import { useT } from "@/lib/i18n";

/** Asked once before a fan starts: they tick that they are 18 or older. */
export function AgeConfirm({
  open,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useT();
  const id = useId();
  const [agreed, setAgreed] = useState(false);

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
          <AlertDialogDescription className="sr-only">{t.ageText}</AlertDialogDescription>
        </AlertDialogHeader>
        <label
          htmlFor={id}
          className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-tint px-4 py-3.5 text-start"
        >
          <Checkbox
            id={id}
            checked={agreed}
            onCheckedChange={(value) => setAgreed(value === true)}
            className="mt-0.5 size-5 rounded-md bg-card shadow-none"
          />
          <span className="text-sm leading-relaxed text-foreground/90">{t.ageText}</span>
        </label>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel className="h-12 rounded-2xl border-border bg-transparent">{t.cancel}</AlertDialogCancel>
          <button type="button" disabled={!agreed} onClick={onConfirm} className={`${primaryButton} h-12 text-sm`}>
            {t.ageContinue}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
