"use client";

import type { MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { HandHeartIcon } from "@phosphor-icons/react";
import { openSupport } from "@/components/support/SupportButton";
import { at } from "@/lib/base";

/**
 * Support, in the foot of every page and on the never-lost page. It is a real link to the Support page, so it works without JavaScript and
 * with a new-tab press; an ordinary press opens the same window as the button at the top. On the Support page
 * itself it is lit, and goes nowhere new.
 */
export default function SupportLink({ href, label, className, iconClass }: { href: string; label: string; className?: string; iconClass?: string }) {
  const path = usePathname();
  const here = (path.endsWith("/") ? path : `${path}/`) === href;

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (here || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    /* Safari does not focus a link on a press, and on closing the focus goes back to whatever had it. */
    event.currentTarget.focus({ preventScroll: true });
    openSupport();
  };

  return (
    <a href={at(href)} onClick={onClick} aria-haspopup={here ? undefined : "dialog"} aria-current={here ? "page" : undefined} className={className}>
      <HandHeartIcon weight="duotone" aria-hidden="true" className={iconClass} />
      {label}
    </a>
  );
}
