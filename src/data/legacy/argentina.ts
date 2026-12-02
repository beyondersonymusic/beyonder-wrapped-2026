/**
 * INTERNO — no importar desde la app.
 * Inventario histórico de campañas del prototipo original (fase 01), conservado como referencia para
 * docs/CAMPAIGN_INVENTORY.md. Las métricas por persona y los enlaces internos de Asana se retiraron
 * (fase 07) antes de publicar el repositorio. La selección pública vive en src/data/editorial/registry.ts.
 */
import type { Campaign } from '../../types/campaign';

export const campaigns: Campaign[] = [
  {
    id: 'argentina-001',
    month: 3,
    artist: 'George Michael',
    title: 'Ganá un Vinilo de George Michael',
    url: 'https://forms.sonymusicfans.com/campaign/george-michael-contest-merch-2026/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/george-michael.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-002',
    month: 4,
    artist: 'Michael Jackson',
    title: 'Ganá un Vinilo de Michael Jackson',
    url: 'https://forms.sonymusicfans.com/campaign/michaeljackson-vinyl-giveaway-form-2026/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/michael-jackson.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-003',
    month: 4,
    artist: 'Zara Larsson',
    title: 'Localización Midnight Sun: Girls Trip Zara Larsson',
    url: 'https://forms.sonymusicfans.com/campaign/zara-larsson-girls-trip-t-shirt-giveaway-ar/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/zara-larsson.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-004',
    month: 4,
    artist: 'LA T Y LA M',
    title: 'GANÁ DOS ENTRADAS para LA T Y LA M',
    url: 'https://forms.sonymusicfans.com/campaign/latlam-giveaway-2026/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/la-t-y-la-m.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-005',
    month: 5,
    artist: 'Harry Styles',
    title: 'Vive "TOGETHER TOGETHER" en Sao Paulo',
    url: 'https://forms.sonymusicfans.com/campaign/wbtt-saopaulo-ar/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/harry-styles.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-006',
    month: 6,
    artist: 'Leon Bridges',
    title: 'Gana un paquete de mercancía de Jazz Cafe',
    url: 'https://forms.sonymusicfans.com/campaign/leon-bridges-jazz-cafe-merch-bundle-giveaway-ar/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/leon-bridges.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-007',
    month: 7,
    artist: 'Jamiroquai',
    title: 'Participá para ganar',
    url: 'https://forms.sonymusicfans.com/campaign/commercial_jamiroquai_signed_vinyl_pd_2026-ar/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/jamiroquai.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-008',
    month: 9,
    artist: 'Silvestre y La Naranja',
    title: 'Concurso de videos en TikTok',
    url: 'https://forms.sonymusicfans.com/campaign/silvestreylanaranja-signupform-2026/',
    platform: 'SMF',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/silvestre-y-la-naranja.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-009',
    month: 9,
    artist: 'Miranda!',
    title: 'BOM con contraseña + video que se autodestruye',
    url: 'https://sme.wyng.com/6acfd6a0ce1e333ff5a8e8d9',
    platform: 'Wyng',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/miranda.jpg',
    status: 'unverified',
  },
  {
    id: 'argentina-010',
    month: 10,
    artist: 'BOM, Miranda!, Lali',
    title: 'Réplica Linkfire Bailar o Morir + widget Bandsintown',
    url: 'https://sme.wyng.com/6aff47f5654613f5c905bce5',
    platform: 'Wyng',
    type: 'Concurso / Landing',
    image: '/assets/campaigns/argentina/bom-miranda-lali.jpg',
    status: 'unverified',
  },
];

/** Datos de referencia del prototipo que no se muestran (tareas Asana, actividad por artista premiado). */
export const reference = {
  asanaTasks: 53,
  grammyArtistActivity: {
    'Milo J': {
      awards: 4,
      tasks: 2,
    },
  },
};
