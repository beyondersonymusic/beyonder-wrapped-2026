import type { HubRegionConfig, RegionConfig, RegionId } from '../types/region';

/**
 * Configuración ligera de las seis regiones (se incluye en el bundle principal).
 * El contenido pesado (estadísticas, campañas, calendario) se carga bajo demanda con `load()`.
 *
 * Paleta compartida de los prototipos: azul #080816 · blanco #F6F6F6 · rosa #DF1A90 ·
 * verde #AAE800 · morado #8A008A · rosa claro #FF6FC0. Los seis prototipos usan la misma paleta;
 * la diferenciación regional del hub y del reproductor se construye combinando esos colores.
 */
const SONY_LOGO = '/assets/branding/logo-sony-music.png';

const DEFAULT_VOLUME = 0.35;

/** Las seis regiones del hub. LREG no está aquí a propósito (ver LREG_REGION). */
export const REGIONS: HubRegionConfig[] = [
  {
    id: 'usl',
    path: 'usl',
    shortCode: 'USL',
    name: 'US Latin',
    titleName: 'US Latin',
    fullName: 'US Latin',
    label: 'Sony Music US Latin',
    partnerLabel: 'Sony',
    totalLabel: 'US Latin',
    logo: { src: SONY_LOGO, alt: 'US Latin', wide: false, showRegionName: true },
    theme: {
      surface: '#DF1A90',
      ink: '#080816',
      accent: '#AAE800',
      accentInk: '#080816',
      themeColor: '#DF1A90',
    },
    audio: {
      artist: 'Milo J',
      title: 'Niño',
      src: '/assets/audio/usl.mp3',
      cover: '/assets/audio/covers/usl.webp',
      spotifyUrl: 'https://open.spotify.com/intl-es/track/4aDbrgm1ZaebS1Bb2dOXac?autoplay_ok=1',
      defaultVolume: DEFAULT_VOLUME,
      loop: true,
    },
    load: () => import('./regions/usl'),
    loadEditorial: () => import('virtual:wrapped-editorial/usl'),
  },
  {
    id: 'mexico',
    path: 'mexico',
    shortCode: 'México',
    name: 'México',
    titleName: 'México',
    fullName: 'México',
    label: 'Sony Music México',
    partnerLabel: 'Sony',
    totalLabel: 'México',
    logo: { src: SONY_LOGO, alt: 'México', wide: false, showRegionName: true },
    theme: {
      surface: '#AAE800',
      ink: '#080816',
      accent: '#DF1A90',
      accentInk: '#FFFFFF',
      themeColor: '#AAE800',
    },
    audio: {
      artist: 'Edén Muñoz',
      title: 'Piedras a la Luna',
      src: '/assets/audio/mexico.mp3',
      // Portada existente del prototipo de México (tarjeta Latin Grammy); se reutiliza sin duplicarla.
      cover: '/assets/artists/eden-munoz-latin-grammy.jpg',
      spotifyUrl: 'https://open.spotify.com/intl-es/track/2Cz7K3FrJIYMkpxDbrqtu',
      defaultVolume: DEFAULT_VOLUME,
      loop: true,
    },
    load: () => import('./regions/mexico'),
    loadEditorial: () => import('virtual:wrapped-editorial/mexico'),
  },
  {
    id: 'cac',
    path: 'cac',
    shortCode: 'CAC',
    name: 'Centroamérica y Caribe',
    titleName: 'CAC',
    fullName: 'Centroamérica y Caribe',
    label: 'Sony Music Centroamérica y Caribe',
    partnerLabel: 'Sony',
    totalLabel: 'Centroamérica y Caribe',
    logo: { src: SONY_LOGO, alt: 'Centroamérica y Caribe', wide: false, showRegionName: true },
    theme: {
      surface: '#8A008A',
      ink: '#F6F6F6',
      accent: '#AAE800',
      accentInk: '#080816',
      themeColor: '#8A008A',
    },
    audio: {
      artist: 'J Noa & Trooko',
      title: 'ANTISISTEMA',
      src: '/assets/audio/cac.mp3',
      // Portada existente del prototipo de CAC (tarjeta Latin Grammy); se reutiliza sin duplicarla.
      cover: '/assets/artists/j-noa-y-trooko-latin-grammy.jpg',
      spotifyUrl: 'https://open.spotify.com/intl-es/track/3cKnb09OERSpDLC5dqaP1y',
      defaultVolume: DEFAULT_VOLUME,
      loop: true,
    },
    load: () => import('./regions/cac'),
    loadEditorial: () => import('virtual:wrapped-editorial/cac'),
  },
  {
    id: 'records5020',
    path: '5020',
    shortCode: '5020',
    name: '5020 Records',
    titleName: '5020 Records',
    fullName: '5020 Records',
    label: '5020 Records',
    partnerLabel: '5020',
    totalLabel: '5020 Records',
    logo: {
      src: '/assets/branding/logo-5020-records.png',
      alt: '5020 Records',
      wide: true,
      showRegionName: false,
    },
    theme: {
      surface: '#F6F6F6',
      ink: '#080816',
      accent: '#DF1A90',
      accentInk: '#FFFFFF',
      themeColor: '#F6F6F6',
    },
    audio: {
      artist: 'CA7RIEL & Paco Amoroso',
      title: "Beto's Horns",
      src: '/assets/audio/records-5020.mp3',
      cover: '/assets/audio/covers/records-5020.webp',
      spotifyUrl: 'https://open.spotify.com/intl-es/track/53rDh4kB1LJyLgnxm8K6Np',
      defaultVolume: DEFAULT_VOLUME,
      loop: true,
    },
    load: () => import('./regions/records5020'),
    loadEditorial: () => import('virtual:wrapped-editorial/records5020'),
  },
  {
    id: 'chile',
    path: 'chile',
    shortCode: 'Chile',
    name: 'Chile',
    titleName: 'Chile',
    fullName: 'Chile',
    label: 'Sony Music Chile',
    partnerLabel: 'Sony',
    totalLabel: 'Chile',
    logo: { src: SONY_LOGO, alt: 'Chile', wide: false, showRegionName: true },
    theme: {
      surface: '#080816',
      ink: '#F6F6F6',
      accent: '#FF6FC0',
      accentInk: '#080816',
      themeColor: '#080816',
    },
    audio: {
      artist: 'Princesa Alba',
      title: 'Tus Estaciones',
      src: '/assets/audio/chile.mp3',
      cover: '/assets/audio/covers/chile.webp',
      spotifyUrl: 'https://open.spotify.com/intl-es/track/1HdbdsE2jVzOlratM6fh9R',
      defaultVolume: DEFAULT_VOLUME,
      loop: true,
    },
    load: () => import('./regions/chile'),
    loadEditorial: () => import('virtual:wrapped-editorial/chile'),
  },
  {
    id: 'argentina',
    path: 'argentina',
    shortCode: 'Argentina',
    name: 'Argentina',
    titleName: 'Argentina',
    fullName: 'Argentina',
    label: 'Sony Music Argentina',
    partnerLabel: 'Sony',
    totalLabel: 'Argentina',
    logo: { src: SONY_LOGO, alt: 'Argentina', wide: false, showRegionName: true },
    theme: {
      surface: '#FF6FC0',
      ink: '#080816',
      accent: '#F6F6F6',
      accentInk: '#080816',
      themeColor: '#FF6FC0',
    },
    audio: {
      artist: 'Nicki Nicole',
      title: 'Rayo de Sol Represión',
      src: '/assets/audio/argentina.mp3',
      cover: '/assets/audio/covers/argentina.webp',
      spotifyUrl: 'https://open.spotify.com/intl-es/track/1jrN22ZAZld1LN19cnRHDW',
      defaultVolume: DEFAULT_VOLUME,
      loop: true,
    },
    load: () => import('./regions/argentina'),
    loadEditorial: () => import('virtual:wrapped-editorial/argentina'),
  },
];


/**
 * Oficina Regional (LREG): séptimo Wrapped, accesible solo por URL directa (/lreg). No aparece en el
 * hub ni en la navegación pública. No tiene canción asignada: no se inventa ni se reutiliza otra, así
 * que la experiencia arranca sin música (sin `audio`).
 */
export const LREG_REGION: RegionConfig = {
  id: 'lreg',
  path: 'lreg',
  shortCode: 'LREG',
  name: 'Oficina Regional',
  titleName: 'Oficina Regional (LREG)',
  fullName: 'Oficina Regional',
  label: 'Oficina Regional (LREG)',
  partnerLabel: 'Sony',
  totalLabel: 'Oficina Regional',
  logo: { src: SONY_LOGO, alt: 'Oficina Regional', wide: false, showRegionName: true },
  theme: {
    surface: '#DF1A90',
    ink: '#F6F6F6',
    accent: '#AAE800',
    accentInk: '#080816',
    themeColor: '#DF1A90',
  },
  load: () => import('./regions/lreg'),
  loadEditorial: () => import('virtual:wrapped-editorial/lreg'),
};

/** Todos los Wrapped enrutables (seis regiones + LREG). */
export const ROUTED_REGIONS: RegionConfig[] = [...REGIONS, LREG_REGION];

export const REGION_BY_PATH: Record<string, RegionConfig> = Object.fromEntries(
  ROUTED_REGIONS.map((r) => [r.path, r]),
);

export const getRegion = (id: RegionId) => REGIONS.find((r) => r.id === id)!;

export const SITE_TITLE = 'Beyonder Wrapped 2026';
