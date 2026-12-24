/*
 * Versiones anteriores de este sitio, en español. Los nombres de archivo, las direcciones y los
 * interruptores (`linked`, `open`, `now`) vienen del inglés (src/data/earlier.ts): aquí solo se traducen
 * las palabras.
 *
 * Traducción hecha con un asistente de IA (Claude Code), aún sin revisar por TMade Alex.
 */

import { earlier as en } from "../earlier";
import type { Earlier } from "../earlier";

const corrected = "No se guardó como versión: una línea se corrigió el 3 de diciembre, así que no se vuelve a mostrar. Su historia está en el AstroLog.";

const words: Record<string, { name: string; day: string; line: string; note?: string }> = {
  "the-desk-and-the-lens": {
    name: "El escritorio y el lente",
    day: "24 de noviembre de 2026",
    line: "Su sitio web sale al aire. Cada página se ve a través de uno de dos cristales: su pantalla de trading o su cámara.",
    note: corrected,
  },
  "spanish-and-the-red-pill": {
    name: "El español, y la píldora roja",
    day: "24 de noviembre de 2026",
    line: "Cada página recibe su gemela en español y una bienvenida en la primera visita, y el escritorio de trading recibe la píldora roja y la píldora azul.",
    note: corrected,
  },
  "the-studio-and-the-chair": {
    name: "El estudio y la silla",
    day: "3 de diciembre de 2026",
    line: "Sus fotografías cuelgan en una pared curva, la página de trading termina en un escritorio visto desde el asiento, y la pestaña muestra una marca con su propio nombre.",
  },
  "a-desk-you-could-touch": {
    name: "Un escritorio que se podría tocar",
    day: "7 de diciembre de 2026",
    line: "El escritorio al final de la página de trading es una pequeña maqueta, iluminada, y el estudio tiene la luz de un fotógrafo.",
  },
  "the-desk-stays-up": {
    name: "El escritorio se queda, y una elección de gráficos",
    day: "8 de diciembre de 2026",
    line: "La maqueta del escritorio ya no vuelve sola al dibujo, y la bienvenida pregunta cuánto debe dibujar el sitio.",
  },
  "the-desk-you-can-play": {
    name: "El escritorio para jugar",
    day: "8 de diciembre de 2026",
    line: "Seis pantallas y una laptop, una repetición de velas para recorrer, y cosas en el escritorio que responden cuando se tocan.",
  },
  "the-studio-a-museum-light": {
    name: "El estudio, iluminado como un museo",
    day: "8 de diciembre de 2026",
    line: "Una luz fría sube por la pared del estudio bajo cada foto, y nada cuelga delante del arte.",
  },
  "support-as-a-page": {
    name: "Apoyo, en una página",
    day: "24 de diciembre de 2026",
    line: "La lista de la ventana de Apoyo tiene su propia página, en inglés y en español, y Apoyar está al final de cada página.",
  },
  "more-doors-for-every-friend": {
    name: "Más puertas para cada amigo",
    day: "12 de diciembre de 2026",
    line: "La tarjeta de cada amigo abre más de sus propias páginas, cada recuadro tiene un nombre de usuario y una línea que invita, y dos saludos están lado a lado.",
  },
  "friends-you-can-open": {
    name: "Amigos que se pueden abrir",
    day: "12 de diciembre de 2026",
    line: "Cada amigo abre una tarjeta con sus propias páginas, la fila de amigos no termina nunca, y la barra y el pie están ordenados como en los dos sitios hermanos.",
  },
  "friends-and-three-marks": {
    name: "Amigos, tres marcas y la galleta",
    day: "12 de diciembre de 2026",
    line: "Una página de agradecimiento a las personas que lo acompañan, cada uno de los tres dibujos de su nombre en un lugar propio, y una galleta que muestra todo lo que el sitio guarda.",
  },
};

export const earlier: Earlier = {
  ...en,
  door: "Versiones anteriores de este sitio",
  short: "Versiones anteriores",
  kicker: "Versiones anteriores",
  title: "Este sitio, como era",
  line: "Todas las versiones de este sitio, de la más antigua a la más nueva. Una versión guardada se abre tal como era en su día.",
  quiet: "Ninguna otra página de este sitio enlaza a esta, y se pide a los buscadores que no la listen.",
  listLabel: "Las versiones de este sitio, de la más antigua a la más nueva",
  here: "Estás aquí",
  open: "Abrirla como era",
  openLabel: "Abrir este sitio como era:",
  changed: "Su historia en el AstroLog",
  changedLabel: "La historia en el AstroLog:",
  away: "Guardada aparte. Esta versión no se muestra ahora.",
  versions: en.versions.map((v) => ({ ...v, ...(words[v.id] ?? {}) })),
  preview: {
    ...en.preview,
    label: "Próximamente",
    name: "La vista previa",
    short: "Vista previa",
    line: "Lo que se está preparando para este sitio. Aún no está al aire, y puede cambiar.",
    open: "Abrir la vista previa",
  },
};
