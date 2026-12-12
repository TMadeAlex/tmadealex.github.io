"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, HandHeartIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";
import DeskPanel from "@/components/desk/DeskPanel";
import { Translation } from "@/components/Cite";
import type { Friend, Friends, Read } from "@/data/friends";
import { useStill } from "@/lib/use-media";

/** How fast the row drifts, in pixels a second. Slow enough to read a tile as it passes. */
const SPEED = 26;

interface FriendsRowProps {
  people: Friend[];
  words: Friends["row"];
  leave: Friends["leave"];
}

/** A small link to a page that was read, with the day: "relayperps.app, read 11 December 2026". */
function ReadLink({ source, read }: { source: Read; read: string }) {
  return (
    <a href={source.href} rel="noopener noreferrer" className="cite" data-where={`${source.label}.`}>
      {source.label}, {read} {source.readOn}
    </a>
  );
}

/** One friend: the name in type, a line of their own, where the two stand side by side, and the link. */
function Tile({ person, words }: { person: Friend; words: Friends["row"] }) {
  const { own, beside, page } = person;
  /* A line read on the very page the tile opens is not linked twice: the tile's own link is that page. */
  const ownIsPage = own?.source.href === page.href;
  return (
    <li className="friend">
      {person.as ? <span className="friend-as">{person.as}</span> : null}
      <h2 className="friend-name">{person.name}</h2>
      {own ? (
        <figure className="friend-own">
          <figcaption className="friend-label">{words.own}</figcaption>
          <blockquote lang="en">
            <p>
              <span aria-hidden="true">“</span>
              {own.text}
              <span aria-hidden="true">”</span>
            </p>
          </blockquote>
          <Translation text={own.translation} />
          <p className="friend-read">
            {ownIsPage ? (
              <span className="cite cite-plain">
                {own.source.label}, {words.read} {own.source.readOn}
              </span>
            ) : (
              <ReadLink source={own.source} read={words.read} />
            )}
          </p>
        </figure>
      ) : null}
      <div className="friend-beside">
        <p className="friend-label">{words.beside}</p>
        <p className="friend-beside-text">{beside.text}</p>
        <p className="friend-read">
          <ReadLink source={beside.source} read={words.read} />
        </p>
      </div>
      <a href={page.href} rel="noopener noreferrer" className="friend-door" data-where={page.where}>
        <span>
          {words.open} {page.label}
        </span>
        <ArrowUpRightIcon weight="bold" aria-hidden="true" />
      </a>
    </li>
  );
}

/**
 * The friends, as tiles in a row that drifts slowly from right to left, the way a tape of the day's sessions
 * would. It holds still under the pointer, while the keyboard is inside it, while the card below is open, and
 * when "Hold the row still" is pressed. Every tile is reached with Tab, and the row brings it into sight.
 *
 * Nothing drifts for a device that asks for less motion, or for a visitor who chose "still": the tiles then
 * stand as a plain list, and the buttons are not shown (src/styles/friends.css decides that before the page
 * is drawn, so nothing jumps).
 *
 * Every link on a tile leads to another website. So each one first opens the card the desk uses for its three
 * objects that lead away (DeskPanel): where the link leads, then Go, a real link, and Stay.
 */
export default function FriendsRow({ people, words, leave }: FriendsRowProps) {
  const still = useStill();
  const [held, setHeld] = useState(false);
  /* How many copies follow the list, so the row is always wider than the screen and can come round. */
  const [copies, setCopies] = useState(1);
  const [away, setAway] = useState<{ href: string; where: string } | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef<HTMLElement | null>(null);
  /* Why the row is holding still just now: the pointer, the keyboard, the card, or a press of an arrow. */
  const pause = useRef({ pointer: false, focus: false, until: 0 });
  const moving = !still && !held;

  /* The width of the list and the gap after it: the distance after which the row has come round. */
  const span = useCallback(() => {
    const row = rowRef.current;
    const first = row?.querySelector<HTMLElement>(".friends-set");
    if (!row || !first) return 0;
    return first.offsetWidth + parseFloat(getComputedStyle(row.firstElementChild as HTMLElement).columnGap || "0");
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || still) return;
    const measure = () => {
      const one = span();
      if (one > 0) setCopies(Math.max(1, Math.ceil(row.clientWidth / one)));
    };
    /* The watcher calls back once as it starts, and again whenever the row changes width. */
    const watch = new ResizeObserver(measure);
    watch.observe(row);
    return () => watch.disconnect();
  }, [still, span]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !moving) return;
    let frame = 0;
    let last = performance.now();
    let carry = 0;
    const step = (now: number) => {
      const passed = Math.min(now - last, 64);
      last = now;
      const p = pause.current;
      if (!p.pointer && !p.focus && now > p.until && !document.hidden) {
        const one = span();
        if (one > 0) {
          carry += (SPEED * passed) / 1000;
          const whole = Math.floor(carry);
          if (whole >= 1) {
            carry -= whole;
            const next = row.scrollLeft + whole;
            row.scrollLeft = next >= one ? next - one : next;
          }
        }
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [moving, span]);

  /* An arrow moves the row by one tile. The row stays round: going back from its start begins from the copy. */
  const nudge = (way: 1 | -1) => {
    const row = rowRef.current;
    const tile = row?.querySelector<HTMLElement>(".friend");
    const one = span();
    if (!row || !tile || one <= 0) return;
    const by = tile.offsetWidth + parseFloat(getComputedStyle(tile.parentElement as HTMLElement).columnGap || "0");
    pause.current.until = performance.now() + 2600;
    if (way < 0 && row.scrollLeft < by) row.scrollLeft += one;
    if (way > 0 && row.scrollLeft >= one) row.scrollLeft -= one;
    row.scrollBy({ left: way * by, behavior: "smooth" });
  };

  /* Any link in the row leads away: the card comes first, and says where. */
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    event.preventDefault();
    fromRef.current = link;
    pause.current.until = Number.POSITIVE_INFINITY;
    setAway({ href: link.href, where: link.dataset.where ?? link.href });
  };

  const onClosed = () => {
    setAway(null);
    pause.current.until = performance.now() + 1200;
    fromRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <div
        ref={rowRef}
        className="friends-row"
        role="region"
        aria-label={words.label}
        onClick={onClick}
        onPointerEnter={() => {
          pause.current.pointer = true;
        }}
        onPointerLeave={() => {
          pause.current.pointer = false;
        }}
        onFocus={() => {
          pause.current.focus = true;
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) pause.current.focus = false;
        }}
      >
        <div className="friends-track">
          <ul className="friends-set">
            {people.map((person) => (
              <Tile key={person.id} person={person} words={words} />
            ))}
          </ul>
          {/* The same tiles again, so the row comes round. They are for the eye only: not read out, not reached by the keyboard. */}
          {still
            ? null
            : Array.from({ length: copies }, (_, copy) => (
                <ul key={copy} className="friends-set friends-copy" aria-hidden="true" inert>
                  {people.map((person) => (
                    <Tile key={person.id} person={person} words={words} />
                  ))}
                </ul>
              ))}
        </div>
      </div>

      <div className="frame friends-foot">
        <p className="friends-order">{words.order}</p>
        <div className="friends-buttons">
          <button type="button" className="friends-button" aria-label={words.earlier} title={words.earlier} onClick={() => nudge(-1)}>
            <ArrowLeftIcon weight="bold" aria-hidden="true" />
          </button>
          <button type="button" className="friends-button friends-hold" onClick={() => setHeld((was) => !was)}>
            {held ? <PlayIcon weight="fill" aria-hidden="true" /> : <PauseIcon weight="fill" aria-hidden="true" />}
            <span>{held ? words.drift : words.hold}</span>
          </button>
          <button type="button" className="friends-button" aria-label={words.further} title={words.further} onClick={() => nudge(1)}>
            <ArrowRightIcon weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>

      <DeskPanel
        open={away ? away.href : null}
        variant="card"
        title={leave.title}
        line=""
        icon={HandHeartIcon}
        leave={away ? { href: away.href, where: away.where, web: true } : null}
        words={{ close: leave.close, back: leave.back, leave }}
        from={() => fromRef.current}
        still={still}
        onClosed={onClosed}
      />
    </>
  );
}
