"use client";

import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { openEnquiry, type EnquiryTopic } from "./enquiry-events";

/**
 * Opens the enquiry dialog on the current page, as the reference's #enquiry-<topic> links did.
 * Without JavaScript it is a plain link to the Contact page with the topic.
 */
export function EnquiryLink({
  topic,
  className,
  children,
}: {
  topic: Extract<EnquiryTopic, "general" | "event">;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={`/contact?topic=${topic}`}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        openEnquiry(topic);
      }}
    >
      {children}
    </Link>
  );
}
