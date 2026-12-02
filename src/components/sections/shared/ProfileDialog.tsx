"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

type ProfileDialogProps = {
  /** The button's content ("Profile" and the person's name for screen readers). */
  trigger: ReactNode;
  triggerClassName?: string;
  /** Dialog heading: the person's name. */
  title: ReactNode;
  /** Left of the heading: the photo. */
  photo: ReactNode;
  /** Under the heading: post and title. */
  details: ReactNode;
  /** The profile text (the dialog's description). */
  profile: ReactNode;
  closeLabel: string;
};

/**
 * A member's profile in a dialog, so opening it never moves the cards around it. Text comes from
 * the server as props, so the island needs no client messages.
 */
export function ProfileDialog({
  trigger,
  triggerClassName,
  title,
  photo,
  details,
  profile,
  closeLabel,
}: ProfileDialogProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className={triggerClassName}>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[200] flex items-start justify-center overflow-auto bg-overlay px-4 py-[6vh]">
          <Dialog.Content className="relative w-full max-w-[560px] border-t-[6px] border-kasavu bg-cream px-[30px] pt-[30px] pb-7 shadow-dialog outline-none max-tablet:px-5 max-tablet:pt-6">
            <Dialog.Close
              aria-label={closeLabel}
              className="absolute top-3 right-3.5 size-9 cursor-pointer border-0 bg-transparent text-[26px] leading-none text-muted hover:text-forest"
            >
              ×
            </Dialog.Close>
            <div className="grid grid-cols-[88px_minmax(0,1fr)] items-start gap-4 pr-8 max-[380px]:grid-cols-[72px_minmax(0,1fr)] max-[380px]:gap-3">
              {photo}
              <div className="min-w-0 pt-1">
                <Dialog.Title className="m-0 font-display text-[26px] leading-[1.15] font-semibold text-forest max-tablet:text-[23px]">
                  {title}
                </Dialog.Title>
                {details}
              </div>
            </div>
            <Dialog.Description asChild>
              <div className="mt-4 border-t border-gold-border pt-4 font-serif text-[15.5px] leading-[1.65] text-body">
                {profile}
              </div>
            </Dialog.Description>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
