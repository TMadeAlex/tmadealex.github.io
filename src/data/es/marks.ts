/*
 * Su nombre, de tres maneras, en español. Los dibujos y sus archivos vienen del inglés (src/data/marks.ts):
 * aquí solo se traducen las palabras.
 *
 * Traducción hecha con un asistente de IA (Claude Code), aún sin revisar por TMade Alex.
 */

import { marks as en } from "../marks";
import type { Marks } from "../marks";

const words: Record<string, { name: string; spells: string; where: string }> = {
  "one-line": {
    name: "Una línea",
    spells: "TMade Alex, en una línea, con un punto al final",
    where: "Su nombre completo. Está arriba en cada página de este sitio, y lleva a la página principal.",
  },
  "two-lines": {
    name: "Dos líneas",
    spells: "TMade sobre Alex, con un punto al final",
    where: "«TMade» sobre «Alex.». Está arriba en su AstroLog, el registro de cada cambio, y en la pantalla de inicio de un teléfono.",
  },
  ta: {
    name: "TA",
    spells: "T A, con un punto al final",
    where: "Sus iniciales, para lugares pequeños: la pestaña del navegador, el pie de cada página y la esquina de la imagen que muestra un enlace compartido.",
  },
};

export const marks: Marks = {
  ...en,
  title: "Su nombre, de tres maneras",
  intro: "Tres pequeños dibujos de su nombre, hechos para esta casa. Cada uno tiene su lugar.",
  list: en.list.map((mark) => ({ ...mark, ...words[mark.id] })),
  note: "Un asistente los dibujó con la misma letra de este sitio. Todavía no son la elección de TMade Alex: cada uno se quita si él lo dice. La insignia de TRADERMADE sigue siendo de su comunidad.",
};
