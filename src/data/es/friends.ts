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

const collaborations = "Su canal de YouTube, en Collaborations";

/* Por `id`: adónde lleva el enlace (se dice en la tarjeta de salida), la traducción de su línea, y dónde se les ve juntos. */
const words: Record<string, { where: string; translation?: string; beside: string; besideLabel?: string; pageLabel?: string; ownLabel?: string }> = {
  drooby: {
    where: "Relay, la herramienta que hace Drooby, en relayperps.app.",
    translation: "Relay copia cada operación en tus cuentas de Vest y MyFundedPerps, en el momento en que la haces.",
    beside:
      "Esa página dice que Relay es «an independent tool by TraderMade» (una herramienta independiente de TraderMade) y que está «Made by @droobytrades» (hecha por @droobytrades). TraderMade es la comunidad de TMade Alex.",
  },
  erkan: {
    where: "la casa de Erkan, que publica como Market Athlete, en marketathlete.github.io.",
    translation: "Market Athlete une los mercados financieros y el fitness, e impulsa el éxito a través de la disciplina y el crecimiento.",
    beside: "La bio de Erkan en X dice «Streamer @ TraderMade». TraderMade es la comunidad de TMade Alex.",
    besideLabel: "Erkan en X",
  },
  "luna-trades": {
    where: "el canal de Luna Trades, en YouTube.",
    translation: "Dedicado a documentar mi camino hasta ser rentable como day trader.",
    beside:
      "El canal de TMade Alex muestra un video hecho con otras personas, «Are Prop Firms Getting Better—or Just More Expensive?», y nombra a Luna Trades entre quienes colaboraron.",
    besideLabel: collaborations,
    pageLabel: "Luna Trades en YouTube",
    ownLabel: "Luna Trades en YouTube",
  },
  zarb: {
    where: "la página de Zarb, en iamzarb.com.",
    translation: "Una mentoría en grupo para traders serios de prop firms",
    beside:
      "El canal de TMade Alex muestra un video hecho con otras personas, «Are Prop Firms Getting Better—or Just More Expensive?», y nombra a @iamzarb entre quienes colaboraron.",
    besideLabel: collaborations,
  },
};

export const friends: Friends = {
  ...en,
  door: "Amigos",
  doorLine: "Una página de agradecimiento a las personas que lo acompañan.",

  kicker: "Una página de agradecimiento",
  title: "Amigos",
  lead: "Las personas junto a las que TMade Alex aparece en público, cada una en una página propia.",
  thanks: "Un agradecimiento del miembro de su comunidad que hizo este sitio. Nada de esto se dice en nombre de TMade Alex.",
  description: "Una página de agradecimiento: las personas junto a las que TMade Alex aparece en público, cada una con un enlace a una página que esa persona publica.",

  people: en.people.map((person) => {
    const w = words[person.id];
    if (!w) return person;
    return {
      ...person,
      page: { ...person.page, label: w.pageLabel ?? person.page.label, where: w.where },
      own: person.own
        ? {
            ...person.own,
            translation: w.translation,
            source: { ...person.own.source, label: w.ownLabel ?? person.own.source.label, readOn: read },
          }
        : undefined,
      beside: { text: w.beside, source: { ...person.beside.source, label: w.besideLabel ?? person.beside.source.label, readOn: read } },
    };
  }),

  row: {
    label: "Amigos, en fila",
    hold: "Detener la fila",
    drift: "Dejar que la fila avance",
    earlier: "Volver por la fila",
    further: "Seguir por la fila",
    own: "En sus propias palabras",
    beside: "Junto a TMade Alex",
    open: "Abrir",
    read: "leído el",
    order: "En orden alfabético. Nadie va primero.",
  },

  note: {
    title: "Cómo se cuida esta página",
    paragraphs: [
      "Alguien está aquí porque una página pública muestra a los dos juntos. Esa página se nombra en su recuadro, con el día en que se leyó.",
      "Una línea entre comillas es de la propia página de esa persona, palabra por palabra, en inglés, con la traducción debajo. Su trabajo le toca contarlo a cada quien, y aquí no se repite ninguna de sus cifras.",
      "No se copia la foto ni el logo de nadie. Un amigo es un nombre en letras, y un enlace a la página que esa persona publica.",
      "Esta página agradece. No recomienda a una persona, un curso ni una herramienta. Ningún enlace lleva un código, y ninguno le da nada a nadie a través de este sitio.",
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
