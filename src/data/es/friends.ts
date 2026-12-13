/*
 * Amigos, en español. Las direcciones, los nombres y las fuentes vienen del inglés (src/data/friends.ts): aquí
 * solo se traducen las palabras. La línea de cada persona queda en inglés, como está en su propia página, con
 * la traducción debajo.
 *
 * Traducción hecha con un asistente de IA (Claude Code), aún sin revisar por TMade Alex.
 */

import { friends as en } from "../friends";
import type { Friends } from "../friends";

const read = "11 de diciembre de 2026";
const today = "12 de diciembre de 2026";

const collaborations = "Su canal de YouTube, en Collaborations";

/* Para los cuatro nombrados por palabra del miembro que hizo este sitio. "Su nombre": sin género, porque nadie lo ha dicho. */
const word =
  "Su nombre está aquí por palabra del miembro de su comunidad que hizo este sitio, dada el 12 de diciembre de 2026. Para esta página aún no se ha leído una página pública que muestre a los dos juntos.";

/*
 * Por `id`: la línea, adónde lleva cada enlace (en el orden del inglés; se dice en la tarjeta de salida, y
 * `label` cambia cómo se lee el enlace), la traducción de su línea propia, y por qué está aquí.
 */
const words: Record<
  string,
  { line: string; links: { label?: string; where: string }[]; translation?: string; why: string; whyLabel?: string; ownLabel?: string }
> = {
  "clay-hodges": {
    line: "Fundador de Top One Trader y de Top One Futures.",
    links: [
      { where: "Clay Hodges en Instagram." },
      { where: "Clay Hodges en X." },
      { label: "Clay Hodges en YouTube", where: "el canal de Clay Hodges, en YouTube." },
      { where: "Top One Futures, en toponefutures.com." },
    ],
    translation: "Fundador de Top One Trader / Futures",
    why: word,
    ownLabel: "Clay Hodges en X",
  },
  drooby: {
    line: "Hace Relay, una herramienta independiente de TraderMade, y muestra cómo funciona en YouTube.",
    links: [
      { label: "Drooby en YouTube", where: "el canal de Drooby, en YouTube." },
      { label: "El tutorial de Relay", where: "el video de Drooby «Relay: Copy Trade Vest & MyFundedPerps From One Place (Full Demo)», en YouTube." },
      { where: "Relay, la herramienta que hace Drooby, en relayperps.app." },
      { where: "Drooby's World, en droobysworld.com/play/TMADE." },
    ],
    translation: "Relay copia cada operación en tus cuentas de Vest y MyFundedPerps, en el momento en que la haces.",
    why: "Esa página dice que Relay es «an independent tool by TraderMade» (una herramienta independiente de TraderMade) y que está «Made by @droobytrades» (hecha por @droobytrades). TraderMade es la comunidad de TMade Alex.",
  },
  erkan: {
    line: "Publica como Market Athlete, con una casa en la web en marketathlete.github.io.",
    links: [
      { where: "la casa de Erkan, que publica como Market Athlete, en marketathlete.github.io." },
      { where: "Erkan, Market Athlete, en Instagram." },
      { where: "Erkan, Market Athlete, en X." },
      { label: "Market Athlete en YouTube", where: "el canal de Erkan, Market Athlete, en YouTube." },
    ],
    translation: "Market Athlete une los mercados financieros y el fitness, e impulsa el éxito a través de la disciplina y el crecimiento.",
    why: "La bio de Erkan en X dice «Streamer @ TraderMade». TraderMade es la comunidad de TMade Alex.",
    whyLabel: "Erkan en X",
  },
  ike: {
    line: "Encuentra a Ike en Instagram, X, YouTube y Linktree.",
    links: [
      { where: "Ike en Instagram." },
      { where: "Ike en X." },
      { label: "Ike en YouTube", where: "el canal de Ike, en YouTube." },
      { where: "la página de enlaces de Ike, en Linktree." },
    ],
    why: word,
  },
  "luna-trades": {
    line: "Hace videos en YouTube, y aparece entre quienes colaboraron en un video del canal de TMade Alex.",
    links: [{ where: "LunaTrades en Instagram." }, { where: "LunaTrades en X." }, { label: "LunaTrades en YouTube", where: "el canal de LunaTrades, en YouTube." }],
    translation: "Dedicado a documentar mi camino hasta ser rentable como day trader.",
    why: "El canal de TMade Alex muestra un video hecho con otras personas, «Are Prop Firms Getting Better—or Just More Expensive?», y nombra a Luna Trades entre quienes colaboraron.",
    whyLabel: collaborations,
    ownLabel: "LunaTrades en YouTube",
  },
  roblesh: {
    line: "Publica como TradeWellX. Encuentra a TradeWellX en X.",
    links: [{ where: "TradeWellX, en X." }],
    why: word,
  },
  yush: {
    line: "Trader de futuros y educador de order flow, en yushcapital.co.",
    links: [
      { where: "Yush en Instagram." },
      { where: "Yush en X." },
      { label: "Yush en YouTube", where: "el canal de Yush, en YouTube." },
      { where: "el sitio de Yush, en yushcapital.co." },
    ],
    translation: "Trader de futuros y educador de order flow",
    why: word,
  },
  zarb: {
    line: "La página propia de Zarb, iamzarb.com, ofrece una mentoría en grupo.",
    links: [{ where: "Zarb en Instagram." }, { label: "Zarb en YouTube", where: "el canal de Zarb, en YouTube." }, { where: "la página de Zarb, en iamzarb.com." }],
    translation: "Una mentoría en grupo para traders serios de prop firms",
    why: "El canal de TMade Alex muestra un video hecho con otras personas, «Are Prop Firms Getting Better—or Just More Expensive?», y nombra a @iamzarb entre quienes colaboraron.",
    whyLabel: collaborations,
  },
};

/* El día en que se leyó una página, en español: el inglés lo dice con una de dos fechas. */
const day = (english: string) => (english === "12 December 2026" ? today : read);

export const friends: Friends = {
  ...en,
  door: "Amigos",
  doorLine: "Una página de agradecimiento a las personas que lo acompañan.",

  kicker: "Una página de agradecimiento",
  title: "Amigos",
  lead: "Las personas junto a las que está TMade Alex, cada una con páginas propias.",
  thanks: "Un agradecimiento del miembro de su comunidad que hizo este sitio. Nada de esto se dice en nombre de TMade Alex.",
  description: "Una página de agradecimiento: las personas junto a las que está TMade Alex, cada una con enlaces a páginas que esa persona publica.",

  people: en.people.map((person) => {
    const w = words[person.id];
    if (!w) return person;
    return {
      ...person,
      line: w.line,
      links: person.links.map((link, i) => ({ ...link, label: w.links[i]?.label ?? link.label, where: w.links[i]?.where ?? link.where })),
      own: person.own
        ? {
            ...person.own,
            translation: w.translation,
            source: { ...person.own.source, label: w.ownLabel ?? person.own.source.label, readOn: day(person.own.source.readOn) },
          }
        : undefined,
      why: {
        text: w.why,
        source: person.why.source
          ? { ...person.why.source, label: w.whyLabel ?? person.why.source.label, readOn: day(person.why.source.readOn) }
          : undefined,
      },
    };
  }),

  shouts: [
    {
      ...en.shouts[0],
      kicker: "Un saludo",
      line: "TheGexLab tiene una página para TMADE. En sus propias palabras:",
      translation: "TMADE se ha asociado con THEGEXLAB",
      source: { ...en.shouts[0].source, readOn: today },
      where: "la página de TheGexLab para TMADE, en thegexlab.com/tmade.",
      open: "Abrir la página de TheGexLab",
      with: { ...en.shouts[0].with, label: "Con Yush", note: "«Con Yush» es palabra del miembro de su comunidad que hizo este sitio." },
      note: "Esa página es de TheGexLab y nombra su código. Este sitio no gana nada con ella. Nada aquí es asesoría financiera: operar futuros implica un riesgo sustancial de pérdida.",
    },
    {
      ...en.shouts[1],
      kicker: "Un saludo",
      line: "La herramienta de Drooby, en palabras del propio tutorial de Drooby:",
      translation: "Relay es una extensión de navegador gratuita que copia una operación en todas tus cuentas de Vest y MyFundedPerps, y te da las herramientas para manejarlas en un solo lugar.",
      source: { ...en.shouts[1].source, label: "el tutorial de Relay, en YouTube", readOn: today },
      where: "el video de Drooby «Relay: Copy Trade Vest & MyFundedPerps From One Place (Full Demo)», en YouTube.",
      open: "Ver el tutorial",
      with: { ...en.shouts[1].with, label: "Con Drooby" },
      note: "Relay copia órdenes reales entre cuentas de trading: lee su ficha completa antes de instalar nada. Nada aquí es asesoría financiera: operar futuros implica un riesgo sustancial de pérdida.",
    },
  ],

  row: {
    label: "Amigos, en fila",
    hold: "Detener la fila",
    drift: "Dejar que la fila avance",
    earlier: "Volver por la fila",
    further: "Seguir por la fila",
    more: "Haz clic para descubrir más",
    pages: "Sus propias páginas",
    own: "En sus propias palabras",
    why: "Por qué está aquí",
    read: "leído el",
    order: "En orden alfabético. Nadie va primero.",
  },

  note: {
    title: "Cómo se cuida esta página",
    paragraphs: [
      "Alguien está aquí porque una página pública muestra a los dos juntos, o por palabra del miembro de su comunidad que hizo este sitio. Cada tarjeta dice cuál, con el día. El nombre de usuario sobre cada recuadro es el que esa persona usa en una de sus propias páginas.",
      "Una línea entre comillas es de la propia página de esa persona, palabra por palabra, en inglés, con la traducción debajo. Su trabajo le toca contarlo a cada quien, y aquí no se repite ninguna de sus cifras. Nada de una página de Instagram o de X se describe ni se copia: son enlaces, y nada más.",
      "No se copia la foto ni el logo de nadie. Un amigo es un nombre en letras, y enlaces a las páginas que esa persona publica.",
      "Esta página agradece. No recomienda a una persona, un curso ni una herramienta, y nada en ella le da nada a nadie a través de este sitio. De los dos saludos, la página de TheGexLab nombra su código, y lo dice.",
      "Nada en este sitio es asesoría financiera. Operar futuros implica un riesgo sustancial de pérdida.",
    ],
  },

  leave: {
    title: "De salida",
    line: "Vas a salir de este sitio.",
    page: "Esto abre otra página de este sitio:",
    web: "Esto abre otro sitio web:",
    go: "Ir",
    stay: "Quedarme",
    close: "Cerrar",
    back: "Atrás",
  },
};
