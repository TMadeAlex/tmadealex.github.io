/*
 * Lo que este sitio recuerda, en español. Los nombres reales en el almacenamiento del navegador (`key`) vienen
 * del inglés (src/data/remembers.ts) y no se traducen: aquí solo se traducen las palabras.
 *
 * Traducción hecha con un asistente de IA (Claude Code), aún sin revisar por TMade Alex.
 */

import { remembers as en } from "../remembers";
import type { Remembers } from "../remembers";

const words: Record<string, { name: string; text: string }> = {
  "tmadealex-look": {
    name: "El aspecto",
    text: "Noche o mañana, cuando eliges uno, para que la siguiente página se abra con el mismo aspecto.",
  },
  "tmadealex-graphics": {
    name: "Cuánto dibuja",
    text: "Completo, más ligero o quieto, cuando eliges uno en la bienvenida, en el menú o debajo del escritorio.",
  },
  "tmadealex-party": {
    name: "PARTY_MODE",
    text: "Se guarda solo mientras PARTY_MODE está activado: la palabra «on».",
  },
  "tmadealex-pill": {
    name: "La píldora",
    text: "Se guarda solo después de tomar la píldora roja en la página de trading: la palabra «red».",
  },
  "tmadealex-arrival": {
    name: "La bienvenida",
    text: "Que la bienvenida ya se mostró aquí, para que no se abra sola otra vez: la cifra de su ronda, «2». Cuando cambia la forma de recordarla, la ronda sube y todos ven la bienvenida una vez más.",
  },
  "tmadealex-remember": {
    name: "Tu respuesta",
    text: "Se guarda solo si le pides a este sitio que no recuerde: la palabra «no». Mientras está ahí, el sitio no guarda nada más.",
  },
  "tmadealex-astrolog": {
    name: "Cómo se ven esas páginas",
    text: "El aspecto, cuánto se mueve y el tamaño de las letras, cuando los eliges allí.",
  },
  "tmadealex-astrolog:visits": {
    name: "Tu última visita allí",
    text: "Cuándo se abrieron esas páginas por última vez en este dispositivo, para mostrar qué hay de nuevo desde entonces.",
  },
};

const put = <T extends { key: string }>(item: T): T => ({ ...item, ...words[item.key] });

export const remembers: Remembers = {
  ...en,
  label: "Lo que este sitio recuerda",

  title: "Lo que este sitio recuerda",
  lead: "Todo lo que este sitio guarda se guarda en este dispositivo, en el almacenamiento de este navegador, con los nombres de abajo. No hay nada más.",

  items: en.items.map(put),
  answer: put(en.answer),

  beside: {
    title: "Lo que guarda el AstroLog",
    lead: "El AstroLog, el registro de cada cambio en esta casa, es otro grupo de páginas en esta misma dirección, así que lo que guarda está en el mismo almacenamiento. Tiene su propia bienvenida, y la bienvenida de este sitio no la esconde.",
    items: en.beside.items.map(put),
    honours: "Esas páginas también leen tu respuesta. Mientras está guardada, no guardan nada.",
  },

  now: "En este dispositivo ahora:",
  nothing: "nada",
  kept: "hay algo guardado",

  fetched: "Lo que se trae de otros sitios",
  fetchedFrom: [
    { host: "images.squarespace-cdn.com", what: "sus fotos en la página de fotografía, mostradas desde su propio sitio de fotografía (Squarespace sirve sus imágenes desde aquí)" },
    { host: "i.ytimg.com", what: "las cuatro imágenes de video de la portada: las miniaturas propias de YouTube de los videos que abren" },
  ],

  welcomeLead: "La bienvenida de tu primera visita, donde elegiste el idioma, el aspecto y la primera puerta, se vuelve a abrir desde aquí, y desde Bienvenida otra vez en la barra al pie de cada página.",
  welcome: "Bienvenida otra vez",

  sent: "No se envía nada a ninguna parte, y no se usan cookies: la galleta de la esquina es un dibujo. No hay rastreadores ni formularios. Una página le pide a este sitio sus archivos, a su propio sitio de fotografía sus fotos y a YouTube cuatro imágenes de video; esos dos ven una visita, como cualquier servidor de imágenes.",

  ask: "Pedirle a este sitio que no recuerde",
  asked: "Listo. Este sitio borró todo lo de arriba, y desde ahora solo guarda tu respuesta. Cada visita empieza con el aspecto que pide tu dispositivo, y la bienvenida está a un toque en la barra de abajo.",
  standing: "A este sitio se le pidió que no recuerde. Solo guarda tu respuesta.",
  undo: "Dejar que este sitio recuerde otra vez",
  up: "Al principio de esta tarjeta",
  down: "Al final de esta tarjeta",
  undone: "Este sitio recuerda otra vez: el aspecto y tus otras elecciones como están ahora.",

  signal: "Este navegador envía la señal Global Privacy Control. Este sitio la toma como la misma respuesta: borró todo lo de arriba y no guarda nada, ni siquiera la respuesta. Cada visita empieza con el aspecto que pide tu dispositivo, y la bienvenida está a un toque en la barra de abajo.",

  blocked: "Este navegador no deja que este sitio guarde nada, así que no se guarda nada.",

  close: "Cerrar",
};
