/*
 * La página de trading en español. Sus citas, sus cifras y los nombres de sus
 * estrategias quedan como él los dijo; `translation` es la traducción que se
 * muestra debajo. Las sesiones conservan los nombres de sus streams.
 */

import { trading as en } from "../trading";

/*
 * Cada nombre por su `id` (en ../trading.ts): dónde se oye y la traducción de su línea. Un nombre
 * sin línea pública todavía (Breakfast Box) lleva `note` en vez de traducción.
 */
const names: Record<string, { heard: string; translation?: string; note?: string }> = {
  lunchbox: {
    heard: "Oído en su stream de Nueva York del 19 de noviembre",
    translation: "Es parte de la estrategia lunchbox, ¿verdad?",
  },
  "sushi-box": {
    heard: "Un nombre usado en la Asia Session de su canal",
    translation: "Así que seguimos dentro de Sushi Box.",
  },
  "breakfast-box": {
    heard: "Un nombre de su comunidad",
    note: "Ninguna página pública suya leída hasta ahora lo nombra, así que aquí no hay cita. Su propia línea queda guardada para él.",
  },
  vwap: { heard: "Entrevista ALPHAS", translation: "La número dos es operar con VWAP." },
  continuations: {
    heard: "Entrevista ALPHAS",
    translation: "Dejé de intentar atrapar reversiones. Estoy operando continuaciones.",
  },
  po3: { heard: "Su Instagram", translation: "un trade hermoso desde el PO3 de las 10 AM, confirmado con orderflow." },
  "base-hits": { heard: "Entrevista ALPHAS", translation: "Soy de los que van por base hits." },
};

export const trading: typeof en = {
  ...en,
  lead: { ...en.lead, translation: "Opera futuros con confianza." },

  desk: {
    ...en.desk,
    label: "Su escritorio, dibujado como una pantalla de trading",
    eastern: "Nueva York",
    yours: "Tu hora",
    chartLabel: "Gráfico",
    illustration: "Ilustración",
    illustrationLong:
      "Un gráfico de precios inventado, dibujado por esta página como decoración: velas en movimiento y una línea promedio sobre la ventana de su sesión publicada. No son datos de mercado ni sus operaciones.",
    axis: "Cambio desde que abre la ventana, inventado",
    namesTitle: "En su stream",
    namesNote: "Aquí solo se nombran. Cómo funciona cada uno se enseña en vivo.",
    taught: "Se enseña en vivo en YouTube y en TRADERMADE",
    figuresTitle: "Como él lo dice",
    sessionsTitle: "Sesiones",
    riskTitle: "Riesgo",
    tape: "Sus palabras",
    approach: {
      title: "Llegando al escritorio",
      lines: ["NQ + ES", "NY AM 9–11:30 ET · Asia 8–10 p. m. ET", "Gráficos, nombres, cifras"],
      ready: "Listo",
    },
    pills: {
      label: "Elige una pastilla",
      blue: "Pastilla azul",
      red: "Pastilla roja",
      blueLine: "Sus colores: cian sobre noche",
      redLine: "Los del mercado: verde y rojo",
    },
  },

  chair: {
    title: "Acerca una silla",
    intro: "Su escritorio visto desde el asiento: dibujado para esta página, no es una foto del suyo. Cada cosa que hay en él abre una parte de este sitio, o responde cuando juegas con ella.",
    label: "Un escritorio de trading dibujado para esta página, visto desde la silla",
    madeUp: "Inventado",
    note: "Cada vela de estas pantallas la inventa esta página. Nada de esto son datos de mercado ni operaciones suyas.",
    objects: {
      screen: { label: "La repetición, a pantalla completa", line: "Las cuatro pantallas del medio: una repetición de velas inventadas, lo mismo de cinco en una, la cinta, y la hora de Nueva York y la tuya." },
      sessions: { label: "Sus sesiones", line: "La pantalla de la derecha: sus dos sesiones, en tu propia hora." },
      names: { label: "Nombres de sus streams", line: "La pantalla de la izquierda: los nombres que oirás en el stream." },
      notebook: { label: "Sus cifras", line: "El cuaderno: sus cifras en sus propias palabras, con la nota de riesgo." },
      mic: { label: "Míralo en vivo", line: "El micrófono: su canal de YouTube, de lunes a viernes. Arrástralo para mover su brazo." },
      camera: { label: "Su fotografía", line: "La cámara sobre las pantallas: su fotografía, en este sitio." },
      phone: { label: "Sus enlaces", line: "El teléfono: cada enlace a una página suya." },
      chair: { label: "Girar la silla", line: "La silla: arrástrala, o púlsala, para girar y mirar el escritorio." },
      keyboard: { label: "El teclado", line: "El teclado: pulsa sus teclas. Las flechas avanzan y retroceden la repetición, la barra espaciadora la reproduce, L vuelve al vivo." },
      mouse: { label: "El ratón", line: "El ratón: deslízalo por la alfombrilla para recorrer la repetición." },
      laptop: { label: "La laptop", line: "La laptop: abre o cierra su tapa." },
      lamp: { label: "El softbox", line: "El softbox en su soporte: apaga y enciende su luz." },
    },
    leave: {
      line: "Vas a salir del escritorio.",
      page: "Esto abre otra página de este sitio:",
      web: "Esto abre otro sitio web:",
      go: "Ir",
      stay: "Quedarme",
    },
    where: {
      mic: "su canal de YouTube, en YouTube.",
      camera: "la página de fotografía.",
      phone: "la página de contacto, con cada enlace a una página suya.",
    },
    replay: {
      label: "La repetición",
      back: "Una vela atrás",
      forward: "Una vela adelante",
      play: "Reproducir",
      pause: "Pausa",
      live: "En vivo",
      position: "Dónde está la repetición",
      at: "Vela {n} de {total}",
      now: "En vivo: la vela más nueva, aún formándose",
      note: "Inventada por esta página. Arrastra por las pantallas o desliza el ratón para volver atrás; En vivo trae de vuelta la vela más nueva.",
    },
    screens: { live: "En vivo", replay: "Repetición", slower: "Cinco en una", tape: "La cinta", candle: "Vela {n}" },
    toggles: {
      lidOpen: "Abrir la laptop",
      lidClose: "Cerrar la laptop",
      lampOn: "Encender el softbox",
      lampOff: "Apagar el softbox",
    },
    back: "Volver a la silla",
    slow: {
      line: "Este dispositivo está dibujando el escritorio despacio.",
      lighter: "Dibujarlo más ligero",
      still: "Mostrar el dibujo",
      keep: "Dejarlo así",
    },
  },

  intro: {
    ...en.intro,
    title: "El trader",
    text: "Opera futuros de NQ y ES en vivo, de lunes a viernes. En sus propias palabras, el tipo de trader que es:",
    quotes: [
      { ...en.intro.quotes[0], translation: "Creo que simplemente me encanta el scalping." },
      { ...en.intro.quotes[1], translation: "Quiero presentarme y hacer lo mismo todos los días." },
    ],
  },

  sessions: {
    title: "Las sesiones",
    text: "Dos al día, como las nombran los títulos de sus streams. Las horas de abajo están en tu propia hora.",
  },

  names: {
    ...en.names,
    title: "Nombres que oirás en el stream",
    text: "Sus streams tienen sus propias palabras. Esta página solo las nombra. Lo que significan se enseña en vivo en YouTube y en TRADERMADE.",
    list: en.names.list.map((entry) => ({ ...entry, ...names[entry.id] })),
  },

  host: {
    ...en.host,
    title: "Del otro lado del escritorio",
    text: "También es anfitrión: Meet the Trader, en el canal de YouTube de FundedNext, donde conversa con otros traders sobre su camino.",
    quote: { ...en.host.quote, translation: "Muy bien, familia, bienvenidos al show. Bienvenidos a Meet the Traders." },
    elsewhere: {
      ...en.host.elsewhere,
      title: "En otros lugares",
      list: [
        {
          ...en.host.elsewhere.list[0],
          translation: "De JP Morgan a CEO de Prop Firm Match: Kathy Lien explica qué sigue para PFM",
          day: "12 de diciembre de 2026",
          note: "En YouTube. La página del video lo nombra «Alex»; que es TMade Alex es palabra del miembro de su comunidad que hizo este sitio, que lo vio, dada el 12 de diciembre de 2026.",
        },
      ],
      open: "Verlo en YouTube",
    },
  },

  community: {
    ...en.community,
    text: "Su comunidad, en Whop. Él contó de dónde viene el nombre:",
    quote: {
      ...en.community.quote,
      translation:
        "Ni siquiera juego golf, pero pensé que a la gente que hace trading le gusta el golf, y Tailor Made es una marca grande, así que pensé que Trader Made sonaría bien",
    },
    tiers: [
      { ...en.community.tiers[0], label: "TMADE Free Tier", translation: "Acceso limitado a nuestra comunidad de Discord" },
      {
        ...en.community.tiers[1],
        label: "El plan de pago",
        translation: "Pásate a un plan de pago para ver todo el análisis de trading y el contenido exclusivo.",
      },
    ],
    note: "Unirse, los planes y el pago ocurren todos en Whop. Este sitio no vende nada.",
    action: { ...en.community.action, label: "TRADERMADE en Whop" },
  },

  tools: {
    ...en.tools,
    title: "Una herramienta gratis",
    text: "Una extensión de Chrome de TraderMade, gratis, según su ficha. Este sitio solo la señala.",
    warning: "Copia órdenes reales entre cuentas de trading. Lee su ficha completa antes de instalar nada.",
    kind: "Extensión de Chrome gratis",
    list: [
      {
        ...en.tools.list[0],
        translation: "Copia cada operación en tus cuentas de Vest y MyFundedPerps. Una operación, todas las cuentas.",
        maker: "Es una herramienta independiente hecha por @DroobyTrades de TraderMade.",
        official: "No es un producto oficial de Vest ni de MyFundedPerps, y no está afiliada a ninguna de las dos.",
      },
    ],
    renamed: {
      ...en.tools.renamed,
      text: "Relay es el nuevo nombre de los dos hubs de TMADE que esta página mostraba antes. La ficha más antigua lo dice ella misma:",
      translation: "TMADE x My Funded Perps Hub ahora es RELAY",
    },
    link: "Su ficha en la Chrome Web Store (en inglés)",
    read: "Según su ficha, leída el 12 de diciembre de 2026",
    risk: "Nada en este sitio es asesoría financiera. Operar futuros implica un riesgo sustancial de pérdida.",
    riskLink: "La nota de riesgo",
  },

  figures: {
    ...en.figures,
    title: "Como él lo dice",
    text: "Una línea cada una, en sus propias palabras, con dónde se leyó.",
    list: [
      { ...en.figures.list[0], label: "Pagos", translation: "185 mil dólares en pagos" },
      { ...en.figures.list[1], label: "Su código", translation: "Ofertas de prop firms: usa el código TMADE" },
      {
        ...en.figures.list[2],
        label: "Patrocinadores",
        translation: "Vest, E8, Top One Futures, Lucid y Tradeify",
        note: "Agradecidos en su stream como patrocinadores, entre otros. Los nombres van escritos como los imprimen los subtítulos automáticos.",
      },
    ],
  },

  risk: {
    ...en.risk,
    title: "Riesgo",
    his: {
      ...en.risk.his,
      translation:
        "Este stream es solo con fines educativos y de entretenimiento y no es asesoría financiera. Operar futuros implica un riesgo sustancial de pérdida y no es adecuado para todos los inversionistas. Los resultados pasados no garantizan resultados futuros.",
    },
    plain:
      "Las cifras de arriba son suyas, tal como las publicó. No son una promesa de los resultados de nadie. Ningún enlace de este sitio le da nada a quien lo creó.",
    rule: { ...en.risk.rule, translation: "todo trader, al entrar en una posición, debería saber dónde tiene que ir su stop." },
  },
};
