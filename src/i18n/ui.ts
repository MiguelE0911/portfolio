const es = {
  nav: { label: 'Principal', projects: 'Proyectos', about: 'Sobre mí', contact: 'Contacto' },
  skip: 'Saltar al contenido',
  switchLocale: 'Read in English',
  newTab: ' (abre en otra pestaña)',
  home: {
    title: 'Desarrollador de software',
    description:
      'Portafolio de Miguel Aparicio, desarrollador de software en Chiriquí, Panamá: sistemas web, de escritorio y conectados a hardware.',
    lead: 'Desarrollo software web, de escritorio y conectado a hardware. Me importa que los datos sigan siendo correctos aunque todo ocurra a la vez.',
    cta: 'Ver proyectos',
    visual: 'Disco de vinilo girando, dibujado con caracteres de texto. Arrástralo para rayarlo.',
  },
  projects: {
    heading: 'Proyectos',
    intro: 'Cada proyecto es un disco. Elige uno para ver qué resuelve y cómo está hecho.',
    filterLabel: 'Filtrar por lenguaje',
    all: 'Todos',
    count: { one: '{n} proyecto', other: '{n} proyectos' },
    viewLabel: 'Forma de ver los proyectos',
    views: { crate: 'Caja', carousel: 'Carrusel', grid: 'Cuadrícula' },
    open: 'Abrir proyecto',
    previous: 'Proyecto anterior',
    next: 'Siguiente proyecto',
    position: '{title}, {n} de {total}',
    crateLabel: 'PROYECTOS · 33⅓ RPM',
  },
  about: {
    heading: 'Sobre mí',
    body: [
      'Estudio la Licenciatura en Desarrollo y Gestión de Software en la Universidad Tecnológica de Panamá, sede de Chiriquí, y soy miembro activo de IEEE Computer Society Chiriquí.',
      'Trabajo sobre todo en sistemas transaccionales, integridad de datos y pruebas automatizadas. Ahora exploro el desarrollo móvil nativo, la auditoría de calidad y seguridad, y la escalabilidad en la nube.',
      'Fuera del código, me gustan la música y el arte, y caminar con un buen álbum de fondo. De ahí sale la idea de este sitio.',
    ],
    milestone:
      'Presenté DevMatch en el Pitch Challenge de la Feria de Innovación y Emprendimiento Juvenil, Chiriquí 2026.',
    visual:
      'Casete en 3D que gira, dibujado con caracteres de texto. Arrástralo para verlo por ambos lados.',
  },
  contact: {
    heading: 'Contacto',
    body: 'Escríbeme si quieres hablar de un proyecto, una vacante o ingeniería de software.',
    visual:
      'Estrella de cinco puntas hecha con caracteres: la marca de los Joestar, de JoJo. Se dispersa al tocarla.',
  },
  project: {
    tracks: 'Características',
    credits: 'Créditos',
    year: 'Año',
    role: 'Rol',
    stack: 'Tecnologías',
    cover: 'Portada',
    tribute: 'Inspirada en',
    demo: 'Abrir el sitio',
    repo: 'Ver el código',
    back: 'Todos los proyectos',
    visual: 'Mitad de un disco que gira junto a la portada. Arrástralo para rayarlo.',
  },
  player: {
    label: 'Tocadiscos',
    put: 'Poner este disco',
    playing: 'Sonando ahora',
    play: 'Girar el disco',
    pause: 'Detener el disco',
    next: 'Siguiente disco',
    previous: 'Disco anterior',
    soundOn: 'Activar sonido',
    volume: 'Volumen',
    soundOff: 'Silenciar',
    close: 'Quitar el disco',
  },
  settings: {
    open: 'Apariencia',
    vinyl: 'Color del vinilo',
    mode: 'Tema',
    modes: { system: 'Sistema', light: 'Claro', dark: 'Oscuro' },
    quality: 'Animaciones',
    qualities: { auto: 'Automático', static: 'Sin', light: 'Pocas', full: 'Todas' },
  },
  notFound: {
    title: 'Página no encontrada',
    body: 'Este disco no está en la colección.',
    home: 'Volver al inicio',
  },
};

/** Obliga a que cada idioma tenga exactamente los mismos textos. */
export type Dictionary = typeof es;

const en: Dictionary = {
  nav: { label: 'Main', projects: 'Projects', about: 'About', contact: 'Contact' },
  skip: 'Skip to content',
  switchLocale: 'Leer en español',
  newTab: ' (opens in a new tab)',
  home: {
    title: 'Software developer',
    description:
      'Portfolio of Miguel Aparicio, a software developer in Chiriquí, Panama: web, desktop and hardware-connected systems.',
    lead: 'I build web, desktop and hardware-connected software. I care that data stays correct even when everything happens at once.',
    cta: 'See projects',
    visual: 'Spinning vinyl record drawn with text characters. Drag to scratch it.',
  },
  projects: {
    heading: 'Projects',
    intro: 'Each project is a record. Pick one to see what it solves and how it is built.',
    filterLabel: 'Filter by language',
    all: 'All',
    count: { one: '{n} project', other: '{n} projects' },
    viewLabel: 'How to browse the projects',
    views: { crate: 'Crate', carousel: 'Carousel', grid: 'Grid' },
    open: 'Open project',
    previous: 'Previous project',
    next: 'Next project',
    position: '{title}, {n} of {total}',
    crateLabel: 'PROJECTS · 33⅓ RPM',
  },
  about: {
    heading: 'About',
    body: [
      'I study Software Development and Management at the Technological University of Panama in Chiriquí, and I am an active member of the IEEE Computer Society Chiriquí chapter.',
      'I work mostly on transactional systems, data integrity and automated testing. I am now exploring native mobile development, quality and security auditing, and cloud scalability.',
      'Away from code I enjoy music and art, and walking with a good album on. That is where the idea for this site comes from.',
    ],
    milestone:
      'I presented DevMatch at the Pitch Challenge of the Feria de Innovación y Emprendimiento Juvenil, Chiriquí 2026.',
    visual: 'Rotating 3D cassette drawn with text characters. Drag to see both sides.',
  },
  contact: {
    heading: 'Contact',
    body: 'Write to me about a project, a job opening or software engineering in general.',
    visual:
      'Five-pointed star made of characters: the Joestar birthmark from JoJo. It scatters when touched.',
  },
  project: {
    tracks: 'Features',
    credits: 'Credits',
    year: 'Year',
    role: 'Role',
    stack: 'Technologies',
    cover: 'Cover',
    tribute: 'Inspired by',
    demo: 'Open the site',
    repo: 'View the code',
    back: 'All projects',
    visual: 'Half of a record spinning next to the cover. Drag to scratch it.',
  },
  player: {
    label: 'Turntable',
    put: 'Play this record',
    playing: 'Now playing',
    play: 'Spin the record',
    pause: 'Stop the record',
    next: 'Next record',
    previous: 'Previous record',
    soundOn: 'Turn on sound',
    volume: 'Volume',
    soundOff: 'Mute',
    close: 'Remove the record',
  },
  settings: {
    open: 'Appearance',
    vinyl: 'Vinyl color',
    mode: 'Theme',
    modes: { system: 'System', light: 'Light', dark: 'Dark' },
    quality: 'Animations',
    qualities: { auto: 'Automatic', static: 'None', light: 'Few', full: 'All' },
  },
  notFound: {
    title: 'Page not found',
    body: 'This record is not in the collection.',
    home: 'Back to home',
  },
};

export const ui = { es, en };
