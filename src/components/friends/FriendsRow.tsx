"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  GameControllerIcon,
  GlobeHemisphereWestIcon,
  HandHeartIcon,
  InstagramLogoIcon,
  LinktreeLogoIcon,
  MegaphoneIcon,
  PauseIcon,
  PlayCircleIcon,
  PlayIcon,
  XLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import DeskPanel from "@/components/desk/DeskPanel";
import ScrollJump from "@/components/chrome/ScrollJump";
import { Translation } from "@/components/Cite";
import type { Friend, Friends, Place, Read } from "@/data/friends";
import { useStill } from "@/lib/use-media";

/** How fast the row drifts, in pixels a second: slow enough to read a tile as it passes, and slower on a phone. */
const SPEED = 20;
const SPEED_NARROW = 13;
/** How long the row waits, in thousandths of a second: as the page opens, after a mouse leaves it, after a finger lifts. */
const WAIT = { open: 2600, mouse: 900, touch: 4500 };

const placeIcons: Record<Place, Icon> = {
  instagram: InstagramLogoIcon,
  x: XLogoIcon,
  youtube: YoutubeLogoIcon,
  video: PlayCircleIcon,
  game: GameControllerIcon,
  links: LinktreeLogoIcon,
  web: GlobeHemisphereWestIcon,
};

interface FriendsRowProps {
  people: Friend[];
  words: Friends["row"];
  leave: Friends["leave"];
  shouts: Friends["shouts"];
  /** "Jump to the bottom" and "Back to the top", for the button inside a card that scrolls. */
  jump: { bottom: string; top: string };
}

/** A small link to a page that was read, with the day: "relayperps.app, read 12 December 2026". */
function ReadLink({ source, read }: { source: Read; read: string }) {
  return (
    <a href={source.href} rel="noopener noreferrer" className="cite" data-where={`${source.label}.`}>
      {source.label}, {read} {source.readOn}
    </a>
  );
}

/**
 * A handle, with its @ drawn in an element of its own straight before the name. The two sit side by side with no
 * space, so the page (and a screen reader) reads them as one handle, while no file holds an @ followed by a dotted
 * name.
 */
function Handle({ name }: { name: string }) {
  return (
    <>
      <span className="friend-at">@</span>
      {name}
    </>
  );
}

/** What a tile shows: the name in type, the card's first line as a tease, a small picture for each kind of page, and the cue. */
function TileFace({ person, more }: { person: Friend; more: string }) {
  const places = Array.from(new Set(person.links.map((link) => link.place)));
  return (
    <>
      <span className="friend-name">{person.name}</span>
      <span className="friend-tease">{person.line}</span>
      <span className="friend-places" aria-hidden="true">
        {places.map((place) => {
          const PlaceIcon = placeIcons[place];
          return <PlaceIcon key={place} weight="duotone" />;
        })}
      </span>
      <span className="friend-more">
        {more}
        <ArrowRightIcon weight="bold" aria-hidden="true" />
      </span>
    </>
  );
}

/**
 * One friend in the row. In the set that is read out and reached with Tab, the tile is a button; in the two
 * copies either side of it, which are for the eye only, it is the same drawing, and a click on it opens the
 * same card.
 */
function Tile({ person, more, copy }: { person: Friend; more: string; copy: boolean }) {
  return (
    <li className="friend">
      <span className="friend-as">
        <Handle name={person.as} />
      </span>
      {copy ? (
        <div className="friend-tile" data-friend={person.id}>
          <TileFace person={person} more={more} />
        </div>
      ) : (
        <button type="button" className="friend-tile" data-friend={person.id}>
          <TileFace person={person} more={more} />
        </button>
      )}
    </li>
  );
}

/** What the card holds under the name and the plain line: their own pages, their own words, and why they are here. */
function FriendCard({ person, words, jump }: { person: Friend; words: Friends["row"]; jump: FriendsRowProps["jump"] }) {
  const { own, why } = person;
  /* A line read on a page the card already links is not linked twice. */
  const linked = (href: string) => person.links.some((link) => link.href === href);
  return (
    <div className="friend-card">
      <div className="friend-card-pages">
        <h3 className="friend-label">{words.pages}</h3>
        <ul className="friend-links">
        {person.links.map((link) => {
          const PlaceIcon = placeIcons[link.place];
          return (
            <li key={link.href}>
              <a href={link.href} rel="noopener noreferrer" className="friend-link" data-where={link.where}>
                <PlaceIcon weight="duotone" aria-hidden="true" className="friend-link-icon" />
                <span>{link.label}</span>
                <ArrowUpRightIcon weight="bold" aria-hidden="true" className="friend-link-out" />
              </a>
            </li>
          );
        })}
        </ul>
      </div>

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
            {linked(own.source.href) ? (
              <span className="cite cite-plain">
                {own.source.label}, {words.read} {own.source.readOn}
              </span>
            ) : (
              <ReadLink source={own.source} read={words.read} />
            )}
          </p>
        </figure>
      ) : null}

      <div className="friend-why">
        <h3 className="friend-label">{words.why}</h3>
        <p className="friend-why-text">{why.text}</p>
        {why.source ? (
          <p className="friend-read">
            {linked(why.source.href) ? (
              <span className="cite cite-plain">
                {why.source.label}, {words.read} {why.source.readOn}
              </span>
            ) : (
              <ReadLink source={why.source} read={words.read} />
            )}
          </p>
        ) : null}
      </div>
      <ScrollJump labels={jump} />
    </div>
  );
}

/**
 * The friends, as tiles in a row that drifts slowly from right to left and never ends.
 *
 * How it never ends, without a seam (the way the Friends row on Christopher's own thanks page does it): the set
 * of tiles is drawn three times, end to end, at one even spacing, so the row repeats itself exactly every set's
 * width. The view is kept within the middle set's width: whenever it drifts (or is scrolled) past it, it is moved
 * back by exactly one set, to a place that looks the same, so nothing jumps. A finger, a trackpad and the keyboard
 * can still move the row, because it is a strip that scrolls.
 *
 * How the same tile never shows twice at once: a set is always wider than the screen by more than one tile
 * (src/styles/friends.css sets each tile's width from the screen's width and the number of friends).
 *
 * It holds still under the pointer, while the keyboard is inside it, while a card is open, and when "Hold the row
 * still" is pressed. Only the middle set is read out and reached with Tab; the copies are for the eye, and a click
 * on one opens the same card. Nothing drifts for a device that asks for less motion, or for a visitor who chose
 * "still": the tiles then stand as a plain list (decided in the stylesheet, before the page is drawn).
 *
 * Each tile opens a card: the name, one plain line, and the person's own pages. Every link that leads to another
 * website first opens the card the desk uses for its objects that lead away (DeskPanel): where the link leads,
 * then Go, a real link, and Stay.
 */
export default function FriendsRow({ people, words, leave, shouts, jump }: FriendsRowProps) {
  const still = useStill();
  const [held, setHeld] = useState(false);
  const [card, setCard] = useState<string | null>(null);
  const [away, setAway] = useState<{ href: string; where: string } | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLElement | null>(null);
  const fromRef = useRef<HTMLElement | null>(null);
  /* Why the row is holding still just now: the pointer, the keyboard, a card, or a press of an arrow. */
  const pause = useRef({ pointer: false, focus: false, card: false, until: 0 });
  const opened = useRef(false);
  const placed = useRef(false);
  const moving = !still && !held;
  const person = people.find((p) => p.id === card) ?? null;

  /* The row's period: from the first tile of one set to the first tile of the next. */
  const period = useCallback(() => {
    const sets = rowRef.current?.querySelectorAll<HTMLElement>(".friends-set");
    if (!sets || sets.length < 3) return 0;
    return sets[1].offsetLeft - sets[0].offsetLeft;
  }, []);

  /* Keep the view within the middle set's width, moving it by exactly one set when it has drifted past. */
  const keepInside = useCallback(() => {
    const row = rowRef.current;
    const one = period();
    if (!row || one <= 0) return;
    if (row.scrollLeft < one / 2) row.scrollLeft += one;
    else if (row.scrollLeft >= one * 1.5) row.scrollLeft -= one;
  }, [period]);

  /* Before the first drawing: the middle set's first tile stands where the first copy's stood, so nothing moves. */
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row || still) return;
    const watch = new ResizeObserver(() => {
      const one = period();
      if (one <= 0) return;
      if (!placed.current) {
        placed.current = true;
        row.scrollLeft = one;
      } else if (!pause.current.focus && !pause.current.card) keepInside();
    });
    watch.observe(row);
    return () => watch.disconnect();
  }, [still, period, keepInside]);

  /* A finger or a trackpad moved it: keep it inside, unless the keyboard is in it or a card is open. */
  useEffect(() => {
    const row = rowRef.current;
    if (!row || still) return;
    const onScroll = () => {
      if (!pause.current.focus && !pause.current.card) keepInside();
    };
    row.addEventListener("scroll", onScroll, { passive: true });
    return () => row.removeEventListener("scroll", onScroll);
  }, [still, keepInside]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !moving) return;
    let frame = 0;
    let last = performance.now();
    let carry = 0;
    /* The row opens at rest, and sets off after a moment. */
    if (!opened.current) {
      opened.current = true;
      pause.current.until = last + WAIT.open;
    }
    const step = (now: number) => {
      const passed = Math.min(now - last, 64);
      last = now;
      const p = pause.current;
      if (!p.pointer && !p.focus && !p.card && now > p.until && !document.hidden) {
        const one = period();
        if (one > 0) {
          carry += ((row.clientWidth < 640 ? SPEED_NARROW : SPEED) * passed) / 1000;
          const whole = Math.floor(carry);
          if (whole >= 1) {
            carry -= whole;
            const next = row.scrollLeft + whole;
            row.scrollLeft = next >= one * 1.5 ? next - one : next;
          }
        }
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [moving, period]);

  /* An arrow moves the row by one tile. It first steps back or on by one set where needed, so the glide stays inside. */
  const nudge = (way: 1 | -1) => {
    const row = rowRef.current;
    const tile = row?.querySelector<HTMLElement>(".friend");
    const one = period();
    if (!row || !tile || one <= 0) return;
    const by = tile.offsetWidth + parseFloat(getComputedStyle(tile.parentElement as HTMLElement).columnGap || "0");
    pause.current.until = performance.now() + 2600;
    if (way > 0 && row.scrollLeft + by >= one * 1.5) row.scrollLeft -= one;
    if (way < 0 && row.scrollLeft - by < one / 2) row.scrollLeft += one;
    row.scrollBy({ left: way * by, behavior: "smooth" });
  };

  /*
   * A tile was clicked: its card opens. A copy's tile first gives its place to the same tile in the middle set (the
   * row moves by exactly one set, so nothing on the screen changes), so the card grows out of a real button, and
   * the keyboard comes back to it when the card closes.
   */
  const onRowClick = (event: MouseEvent<HTMLDivElement>) => {
    const row = rowRef.current;
    let tile = (event.target as HTMLElement).closest<HTMLElement>("[data-friend]");
    if (!row || !tile) return;
    const id = tile.dataset.friend ?? "";
    const set = tile.closest(".friends-set");
    const sets = Array.from(row.querySelectorAll(".friends-set"));
    const at = set ? sets.indexOf(set) : 1;
    const one = period();
    if (at !== 1 && one > 0) {
      row.scrollLeft += at === 0 ? one : -one;
      tile = sets[1]?.querySelector<HTMLElement>(`[data-friend="${id}"]`) ?? tile;
    }
    tileRef.current = tile;
    pause.current.card = true;
    setCard(id);
  };

  /*
   * Any link on a card or in a shout-out leads away: the way-out card comes first, and says where. A shout-out's
   * "With …" button opens that friend's card instead, growing out of the button.
   */
  const onLeave = (event: MouseEvent<HTMLElement>) => {
    const friend = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-friend]");
    if (friend) {
      tileRef.current = friend;
      pause.current.card = true;
      setCard(friend.dataset.friend ?? null);
      return;
    }
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    event.preventDefault();
    fromRef.current = link;
    pause.current.until = Number.POSITIVE_INFINITY;
    setAway({ href: link.href, where: link.dataset.where ?? link.href });
  };

  /*
   * The keyboard has come to a tile: the row holds still, and brings the whole tile into sight. A tile that was
   * only clicked with a mouse does not hold the row afterwards: the pointer already does that while it is there.
   */
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const row = rowRef.current;
    const tile = (event.target as HTMLElement).closest<HTMLElement>(".friend");
    if (!(event.target as HTMLElement).matches(":focus-visible")) return;
    pause.current.focus = true;
    if (!row || !tile) return;
    const edge = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
    const box = row.getBoundingClientRect();
    const at = tile.getBoundingClientRect();
    if (at.left < box.left + edge) row.scrollLeft -= box.left + edge - at.left;
    else if (at.right > box.right - edge) row.scrollLeft += at.right - (box.right - edge);
  };

  /* The pointer has left: a mouse lets the row go on soon, a finger gives time to read what it stopped on. */
  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    pause.current.pointer = false;
    pause.current.until = Math.max(pause.current.until, performance.now() + (event.pointerType === "mouse" ? WAIT.mouse : WAIT.touch));
  };

  const onCardClosed = () => {
    setCard(null);
    pause.current.card = false;
    pause.current.until = performance.now() + 1200;
    tileRef.current?.focus({ preventScroll: true });
  };

  const onAwayClosed = () => {
    setAway(null);
    pause.current.until = card ? Number.POSITIVE_INFINITY : performance.now() + 1200;
    fromRef.current?.focus({ preventScroll: true });
  };

  /* The tiles' width is worked out from the screen's width and the number of friends (src/styles/friends.css). */
  const sized = { "--friends-n": people.length, "--friends-gaps": Math.max(people.length - 1, 1) } as CSSProperties;
  const set = (copy: boolean, key: string) => (
    <ul key={key} className={copy ? "friends-set friends-copy" : "friends-set"} aria-hidden={copy ? true : undefined}>
      {people.map((p) => (
        <Tile key={p.id} person={p} more={words.more} copy={copy} />
      ))}
    </ul>
  );

  return (
    <>
      <div
        ref={rowRef}
        className="friends-row"
        style={sized}
        role="region"
        aria-label={words.label}
        onClick={onRowClick}
        onPointerEnter={() => {
          pause.current.pointer = true;
        }}
        onPointerLeave={onPointerLeave}
        onFocus={onFocus}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            pause.current.focus = false;
            if (!pause.current.card) keepInside();
          }
        }}
      >
        {/* Three times the same set: a copy, the set itself, a copy. Without motion, the set alone. */}
        <div className="friends-track">{still ? set(false, "set") : [set(true, "before"), set(false, "set"), set(true, "after")]}</div>
      </div>

      {/* Under the row, in the middle: the three buttons, and under them, quietly, how the row is ordered. */}
      <div className="frame friends-foot">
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
        <p className="friends-order">{words.order}</p>
      </div>

      {/* The two shout-outs, side by side: each in its own words, with the friend it goes with and the risk note. */}
      <section className="frame friends-shouts" aria-label={shouts.map((one) => one.name).join(", ")} onClick={onLeave}>
        {shouts.map((one) => (
          <div key={one.id} className="friends-shout-box" aria-labelledby={`friends-shout-${one.id}`} role="group">
            <p className="friend-label">
              <MegaphoneIcon weight="duotone" aria-hidden="true" />
              {one.kicker}
            </p>
            <h2 id={`friends-shout-${one.id}`} className="friends-shout-name">
              {one.name}
            </h2>
            <p className="friends-shout-line">{one.line}</p>
            <blockquote lang="en" className="friends-shout-quote">
              <p>
                <span aria-hidden="true">“</span>
                {one.quote}
                <span aria-hidden="true">”</span>
              </p>
            </blockquote>
            <Translation text={one.translation} />
            <p className="friend-read">
              <span className="cite cite-plain">
                {one.source.label}, {words.read} {one.source.readOn}
              </span>
            </p>
            <div className="friends-shout-doors">
              <a href={one.source.href} rel="noopener noreferrer" className="friend-door" data-where={one.where}>
                <span>{one.open}</span>
                <ArrowUpRightIcon weight="bold" aria-hidden="true" />
              </a>
              <button type="button" className="friend-door friend-door-with" data-friend={one.with.friend} aria-haspopup="dialog">
                <HandHeartIcon weight="duotone" aria-hidden="true" />
                <span>{one.with.label}</span>
              </button>
            </div>
            {one.with.note ? <p className="friends-shout-note">{one.with.note}</p> : null}
            <p className="friends-shout-note">{one.note}</p>
          </div>
        ))}
      </section>

      {/* The card a tile opens. */}
      <DeskPanel
        id="friend-card"
        open={person ? person.id : null}
        variant="card"
        title={person?.name ?? ""}
        line={person?.line ?? ""}
        sub={person ? <Handle name={person.as} /> : undefined}
        icon={HandHeartIcon}
        leave={null}
        words={{ close: leave.close, back: leave.back, leave }}
        from={() => tileRef.current}
        still={still}
        onClosed={onCardClosed}
      >
        {person ? (
          <div onClick={onLeave}>
            <FriendCard person={person} words={words} jump={jump} />
          </div>
        ) : null}
      </DeskPanel>

      {/* The way out: over the card, or on its own from the shout-out. */}
      <DeskPanel
        id="friends-leave"
        open={away ? away.href : null}
        variant="card"
        title={leave.title}
        line=""
        icon={HandHeartIcon}
        leave={away ? { href: away.href, where: away.where, web: true } : null}
        words={{ close: leave.close, back: leave.back, leave }}
        from={() => fromRef.current}
        still={still}
        onClosed={onAwayClosed}
      />
    </>
  );
}
