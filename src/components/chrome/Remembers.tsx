"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { ArrowDownIcon, ArrowUpIcon, CookieIcon, HandWavingIcon, XIcon } from "@phosphor-icons/react";
import type { Kept, Remembers as RemembersWords } from "@/data/remembers";
import { useLocale } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import { askNotToRemember, keptNow, mayRemember, rememberAgain, sendsSignal, wantsStill } from "@/lib/look";

/** Opens the card from the cookie in the bar at the foot of every page. */
export function openRemembers() {
  window.dispatchEvent(new Event("tmade:remembers"));
}

/** What the card found when it looked: the word under each name, whether the site may keep, and the browser's signal. */
interface Found {
  kept: Record<string, string | null> | null;
  may: boolean;
  signal: boolean;
}

/** One name on the list: its real name in storage, what it is for, and what is there now. */
function Item({ item, found, words }: { item: Kept; found: Found; words: RemembersWords }) {
  const value = found.kept ? found.kept[item.key] : null;
  return (
    <li className="remembers-item">
      <p className="remembers-head">
        <code className="remembers-key">{item.key}</code>
        <span className="remembers-name">{item.name}</span>
      </p>
      <p className="remembers-text">{item.text}</p>
      <p className="remembers-now">
        {words.now} <strong>{value === null ? words.nothing : item.shown ? value : words.kept}</strong>
      </p>
    </li>
  );
}

/**
 * The cookie's card: what this site remembers. It lists every item the site keeps on this device, each by its
 * real name in the browser's storage, with what it is for and what is there at this moment; says that nothing
 * is sent anywhere; and has one button, which asks the site not to remember. A browser's Global Privacy Control
 * signal counts as the same answer, and then there is no button to press. The words and the list are in
 * src/data/remembers.ts; the keeping and the clearing are in src/lib/look.ts.
 *
 * The browser's own modal dialog, in the site's window: Escape closes it, Tab stays inside, a click on the
 * dimmed page around it closes it too, and closing it puts the keyboard back on the cookie. Nothing moves.
 */
export default function RemembersWindow({ words }: { words: Record<Locale, RemembersWords> }) {
  const locale = useLocale();
  const t = words[locale];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found>({ kept: null, may: true, signal: false });
  /* What the button just did, said once under the list. */
  const [said, setSaid] = useState<"asked" | "undone" | null>(null);
  /* Whether the card is longer than its window, and which of its ends is in view. */
  const [long, setLong] = useState(false);
  const [end, setEnd] = useState<"top" | "foot" | null>("top");

  const names = [...t.items, t.answer, ...t.beside.items].map((item) => item.key);
  const look = () => setFound({ kept: keptNow(names), may: mayRemember(), signal: sendsSignal() });

  useEffect(() => {
    const onOpen = () => {
      setFound({ kept: keptNow(names), may: mayRemember(), signal: sendsSignal() });
      setSaid(null);
      setOpen(true);
    };
    window.addEventListener("tmade:remembers", onOpen);
    return () => window.removeEventListener("tmade:remembers", onOpen);
    // The names are the list's own, the same in both languages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    if (!dialog.open) dialog.showModal();
    /* The card opens at its top each time. */
    dialog.scrollTop = 0;
    const ends = () => {
      const most = dialog.scrollHeight - dialog.clientHeight;
      setLong(most >= 24);
      setEnd(dialog.scrollTop < 4 ? "top" : dialog.scrollTop > most - 4 ? "foot" : null);
    };
    dialog.addEventListener("scroll", ends, { passive: true });
    const sized = new ResizeObserver(ends);
    sized.observe(dialog);
    return () => {
      dialog.removeEventListener("scroll", ends);
      sized.disconnect();
    };
  }, [open]);

  const go = (to: "top" | "foot") => {
    const dialog = dialogRef.current;
    dialog?.scrollTo({ top: to === "top" ? 0 : dialog.scrollHeight, behavior: wantsStill() ? "auto" : "smooth" });
  };

  const close = () => {
    dialogRef.current?.close();
    setOpen(false);
  };

  const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close();
  };

  const ask = () => {
    askNotToRemember();
    setSaid("asked");
    look();
  };

  const undo = () => {
    rememberAgain();
    setSaid("undone");
    look();
  };

  if (!open) return null;

  const blocked = found.kept === null;
  const line = said === "asked" ? t.asked : said === "undone" ? t.undone : !found.may ? t.standing : "";

  return (
    <dialog ref={dialogRef} className="support remembers-window" aria-labelledby="remembers-title" onClick={onDialogClick} onClose={() => setOpen(false)}>
      <div className="support-card">
        <button type="button" onClick={close} aria-label={t.close} className="support-close">
          <XIcon weight="bold" aria-hidden="true" className="h-5 w-5" />
        </button>
        <p className="risk-window-icon" aria-hidden="true">
          <CookieIcon weight="duotone" />
        </p>
        <h2 id="remembers-title" className="support-title">
          {t.title}
          <span className="dot" aria-hidden="true" />
        </h2>
        <p className="support-lead">{t.lead}</p>

        <ul className="remembers-list">
          {t.items.map((item) => (
            <Item key={item.key} item={item} found={found} words={t} />
          ))}
          <Item item={t.answer} found={found} words={t} />
        </ul>

        <h3 className="remembers-sub">{t.beside.title}</h3>
        <p className="remembers-fine">{t.beside.lead}</p>
        <ul className="remembers-list">
          {t.beside.items.map((item) => (
            <Item key={item.key} item={item} found={found} words={t} />
          ))}
        </ul>
        <p className="remembers-fine">{t.beside.honours}</p>

        <h3 className="remembers-sub">{t.fetched}</h3>
        <ul className="remembers-list">
          {t.fetchedFrom.map((h) => (
            <li key={h.host} className="remembers-item">
              <p className="remembers-head">
                <code className="remembers-key">{h.host}</code>
              </p>
              <p className="remembers-text">{h.what}</p>
            </li>
          ))}
        </ul>
        <p className="remembers-sent">{t.sent}</p>

        {/* The way back to the welcome: the card closes, and the arrival opens again (WelcomeAgain's own event). */}
        <p className="remembers-again">
          <span>{t.welcomeLead}</span>
          <button
            type="button"
            className="button remembers-welcome"
            onClick={() => {
              close();
              window.dispatchEvent(new Event("tmade:arrival"));
            }}
          >
            <HandWavingIcon weight="duotone" aria-hidden="true" />
            {t.welcome}
          </button>
        </p>
      </div>

      {/* The one button, always in sight at the foot of the card, with what it just did said beside it. */}
      <div className="remembers-action">
        {blocked ? (
          <p className="remembers-said">{t.blocked}</p>
        ) : found.signal ? (
          <p className="remembers-said">{t.signal}</p>
        ) : (
          <>
            <p className="remembers-said" role="status">
              {line}
            </p>
            <button type="button" className="button button-solid remembers-button" onClick={found.may ? ask : undo}>
              {found.may ? t.ask : t.undo}
            </button>
          </>
        )}
        {/* Up and down, while the card is longer than its window: last in the Tab order, and over no word. */}
        {long ? (
          <span className="remembers-ends">
            <button type="button" className="remembers-end" onClick={() => go("top")} aria-label={t.up} title={t.up} aria-disabled={end === "top"}>
              <ArrowUpIcon weight="bold" aria-hidden="true" />
            </button>
            <button type="button" className="remembers-end" onClick={() => go("foot")} aria-label={t.down} title={t.down} aria-disabled={end === "foot"}>
              <ArrowDownIcon weight="bold" aria-hidden="true" />
            </button>
          </span>
        ) : null}
      </div>
    </dialog>
  );
}
