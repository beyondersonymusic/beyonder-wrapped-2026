/**
 * Traducciones al inglés del contenido editorial (fase 06). Los nombres propios, artistas, álbumes y
 * campañas se mantienen en su idioma original; solo se traducen descripciones, titulares genéricos y
 * etiquetas. Se fusionan con el registro en publish.ts (nunca se importa desde la app).
 */
import type { RegionId } from '../../types/region';

export interface EnEntry {
  title?: string;
  description: string;
  tags?: string[];
}

export const EN_ENTRY: Record<string, EnEntry> = {
  // US Latin
  'usl-carlos-vives-te-dedico': {
    description: "Dedications, photos and videos that connect fans' stories with the music.",
  },
  'usl-romanticas-valentines': {
    description: 'Personalized musical letters to share through a link.',
  },
  'usl-shakira-fc': {
    description: 'Trivia, a song line-up and Soccer Cards in a bilingual experience.',
  },
  'usl-oscar-maydon-postcards': {
    description: 'Three photos become a personalized summer postcard.',
  },
  'usl-milo-j-lvemc-tour': {
    description: 'A fan-video UGC experience, adapted from Peru to Colombia.',
    tags: ['Peru', 'Colombia', 'UGC'],
  },
  'usl-mariangela-956-fm': {
    description:
      'An interactive border radio station with messages and a customizable Texas passport.',
  },
  'usl-pedro-capo-fulanito': {
    description: 'A character editor to create cards and share them in a gallery.',
  },
  'usl-torrres-player-cards': {
    description: 'Personalized cards and a fan wall for the LOS PLAYERS community.',
  },
  'usl-victor-manuelle-la-parranda': {
    description: 'Break the ice, discover music and create personalized Christmas cards.',
  },
  // México
  'mx-kenia-os-k-de-karma': { description: 'An activation to connect fans with K de Karma.' },
  'mx-lila-downs-cambias-mi-mundo': {
    description: 'An experience that evolved with contests, sign-up and personalized letters.',
  },
  'mx-cri-cri-raton-vaquero': {
    title: 'El Ratón Vaquero, 90th anniversary',
    description: 'A commemorative activation celebrating the musical legacy of Cri-Cri.',
  },
  'mx-enanitos-verdes-ev-plus': {
    description: 'Custom frames inspired by the EV+ visual identity.',
  },
  'mx-kenia-os-mes-kenini': {
    description: 'Four eras, trivia and a community representing its team on social media.',
  },
  'mx-natanael-cano-preventa': {
    title: 'Presale with unique codes',
    description:
      "A form integrated into the artist's website and personalized emails for three cities.",
  },
  'mx-becky-g-baraja-bendita': {
    description: 'A personality quiz with visual results inspired by the album.',
  },
  'mx-midnight-generation-rooted': {
    description: 'Messages for the band turned into personalized cards.',
  },
  'mx-tombochio-next-star-drop': {
    description: 'Fan-submitted T-shirt designs, moderation and public voting.',
  },
  'mx-paloma-morphy-popup': {
    description: 'Sign-up and digital invitation for an in-person experience around the album.',
  },
  // CAC
  'cac-somosfiltr-platform': {
    title: 'Platform evolution',
    description: 'Concerts, galleries, playlists and CRM administration in an evolving ecosystem.',
  },
  'cac-shakira-camina-con-la-loba': {
    description: 'A participation experience adapted to different countries.',
  },
  'cac-kany-garcia-puerta-abierta': {
    description: "A chance to bring fans closer to the artist's concerts.",
  },
  'cac-rawayana-concierto': {
    title: 'Concert tickets',
    description: 'An activation to experience live music in Costa Rica.',
  },
  'cac-romeo-santos-box-set': {
    title: 'Box Set + Tickets',
    description: 'An activation combining physical music and live experiences.',
  },
  'cac-milo-j-vinilo': {
    title: 'Vinyl contest',
    description: 'A vinyl contest for La Vida Era Más Corta for the fan community.',
  },
  'cac-alejandro-sanz-concurso': {
    title: 'Contest',
    description: 'A regional experience adapted to Costa Rica and Guatemala.',
  },
  'cac-soda-stereo-concurso': {
    title: 'Contest',
    description: 'An activation to connect fans with the legacy of Spanish-language rock.',
  },
  'cac-milo-j-lvemc-tour': {
    description: 'A ticket contest for fans in Costa Rica, Guatemala and El Salvador.',
  },
  'cac-mon-laferte-femme-fatale': {
    description: 'A geolocated experience for concerts in Costa Rica and Guatemala.',
  },
  'cac-filtr-photo-dump-email': {
    description:
      'Design and development of the emails that invite fans to relive event moments in Photo Dump.',
  },
  'cac-filtr-aeropost-blind-boxes': {
    description: 'A commercial collaboration with surprise boxes for fans in three countries.',
  },
  // 5020
  '5020-beele-borondo-world': {
    description: 'Launch communication and collaboration in the digital universe of BORONDO.',
    tags: ['Website', 'Email'],
  },
  '5020-kany-garcia-album-journey': {
    title: 'Album and listening party',
    description: 'An email sequence to accompany the listening and the album launch.',
  },
  '5020-ca7riel-paco-free-spirits': {
    description: 'Launch, tour and vinyl emails, with a version designed to re-engage non-openers.',
  },
  '5020-nanpa-basico-album-tour': {
    title: 'Album and tour',
    description: "Ongoing communication around the artist's music and performances.",
  },
  '5020-nathy-peluso-malportada': {
    description: 'A contest connecting the release with the fan community.',
  },
  '5020-carla-morrison-tiny-desk': { description: 'Release promotion through a pre-save.' },
  '5020-kany-garcia-salvame-otra-vez': {
    description: 'Pre-save and communication for the release and the 5020 RCRDS Sessions.',
  },
  '5020-noreh-releases': {
    title: 'Music releases',
    description: 'Pre-saves and emails to accompany their releases.',
  },
  '5020-beele-elvis-pa-bailar-email': {
    description:
      'Pre-save and Out Now music communication; does not include the excluded interactive landing.',
  },
  '5020-shopify-crm': {
    description: 'CRM capture integration through SMF in the store form.',
  },
  '5020-giulia-be-presave': { description: 'Music promotion through a pre-save.' },
  // Chile
  'cl-weekly-newsletters': {
    description: 'Week after week, a collaboration to share new music with fans.',
  },
  'cl-pedro-capo-divina': { description: 'Music release communication.' },
  'cl-harry-styles-rsvp': {
    title: 'Listening preview and RSVP',
    description: 'Sign-up for a listening experience.',
  },
  'cl-rosalia-lux-tour': { description: 'Activations and concert communication in Chile.' },
  'cl-manuel-turizo-apambichao': {
    description: 'Music promotion through email; not the USL mini-game.',
  },
  'cl-manuel-turizo-martinwhite': {
    title: 'Release',
    description: 'Communication and forms to accompany the release.',
  },
  'cl-catalina-bordonas-de-oro': {
    title: 'La alegría de los que lloran',
    description: "A pre-save and contest for Catalina y las Bordonas de Oro's new album.",
  },
  'cl-milo-j-la-jangada': {
    title: 'La Jangada · Private Movie Screening',
    description: 'A form for the private screening of La Jangada, adapted for Chilean fans.',
    tags: ['Fan Experience', 'SMF'],
  },
  'cl-martinwhite-signup': {
    title: 'Sign Up Form',
    description: "A sign-up form for Martinwhite's fans to stay up to date with his news.",
    tags: ['Fan Acquisition', 'SMF'],
  },
  'cl-young-cister-crush': {
    description:
      "A pre-save for Young Cister's new single “crush”, in fans' libraries from release day.",
    tags: ['Pre-save', 'SMF'],
  },
  'cl-alexia-naomi-que-nos-paso': {
    description:
      "Sign-up and giveaway to attend the launch event for Alexia Naomi's “¿Qué nos pasó?”.",
    tags: ['Giveaway', 'SMF'],
  },
  'cl-abrildefresa-signup': {
    title: 'Sign Up Form',
    description: "A sign-up form for Abrildefresa's community.",
    tags: ['Fan Acquisition', 'SMF'],
  },
  'cl-maluma-loco-x-volver': {
    description: 'Local participation in an international presale operation.',
  },
  'cl-chilean-talent-presaves': {
    description: 'A showcase for the releases of Chilean talent.',
  },
  'cl-global-campaigns': {
    title: 'Chile',
    description: 'Adaptations of international campaigns for the local audience.',
  },
  // Argentina
  'ar-bom-bailar-o-morir': {
    description: 'A music experience that integrates concert dates through Bandsintown.',
    tags: ['Bandsintown', 'Concert discovery'],
  },
  'ar-nicki-nicole-jazmines': {
    description: 'Sign-up and an experience linked to Spotify Top Listeners.',
  },
  'ar-bom-landing-secreta': {
    title: 'Secret landing',
    description: 'An experience with a password and ephemeral audiovisual content.',
  },
  'ar-global-campaigns': {
    description:
      'Local adaptations of international contests that bring the catalog and merchandise closer to fans.',
  },
  'ar-la-t-y-la-m': { title: 'Ticket contest', description: 'An activation to enjoy live music.' },
  'ar-harry-styles-together': {
    description: 'An international experience adapted to Argentina.',
  },
  'ar-milo-j-la-jangada': { description: "Argentina's participation in a regional campaign." },
  'ar-silvestre-y-la-naranja': {
    title: 'TikTok videos',
    description: 'A participation activation through TikTok videos.',
  },
  'ar-artist-signup-forms': {
    description: 'Forms that connect local artists with their communities.',
  },
  'ar-maluma-loco-x-volver': {
    description: "Argentina's participation in an international presale operation.",
  },
};

/** Títulos de miembros de agrupaciones que no son nombres propios. */
export const EN_MEMBER: Record<string, string> = {
  'Localización de campaña': 'Campaign localization',
  'Concurso (adaptación Chile)': 'Contest (Chile adaptation)',
  'Concurso Listening Party': 'Listening Party contest',
};

export const EN_REGION: Record<
  RegionId,
  { headline: string; subhead: string; blocks?: Record<string, EnBlock> }
> = {
  usl: {
    headline: 'More than a landing.',
    subhead: 'Ideas turned into experiences to play, create and share.',
  },
  mexico: {
    headline: 'Big ideas, big communities.',
    subhead: 'We connect artists and communities through creativity and technology.',
  },
  cac: {
    headline: 'One region. Great experiences.',
    subhead: 'More connections, more experiences, more Filtr.',
    blocks: {
      'cac-weekly-lines': {
        title: 'Two newsletters. One shared passion for music.',
        body: 'Two independent weekly lines, each with its own voice and its own community.',
        cards: [
          { title: 'Sony Music CAC Weekly Newsletter', body: 'New releases and artist news.' },
          {
            title: 'Filtr CAC Weekly Newsletter',
            body: 'Notifications, music roundups, playlists and community.',
          },
        ],
        footnote: "Plus each campaign's own emails.",
      },
      'cac-geolocated-system': {
        kicker: 'Geolocated system',
        title: 'One landing, multiple markets.',
        body: 'Dynamic content, geolocation and participation conditions adapted to each country: a reusable architecture for the whole region.',
        chips: ['Costa Rica', 'Guatemala', 'El Salvador', 'Dominican Republic'],
      },
    },
  },
  records5020: {
    headline: 'Every release, a new connection.',
    subhead: 'We accompany the music with direct communication with fans.',
  },
  chile: {
    headline: 'Friday after Friday.',
    subhead: 'Consistency also deserves to be celebrated.',
  },
  argentina: {
    headline: 'New ways to experience music.',
    subhead: 'We explore new ways to connect artists with their communities.',
    blocks: {
      'ar-nicki-jazmines-spotlight': {
        kicker: 'Nicki Nicole · Jazmines para ti',
        title: 'One landing, one artist, one experience.',
        body: 'Jazmines para ti was one of the most important landings of the year in Argentina: sign-up and an experience linked to Spotify Top Listeners in CABA, and the one tied to the Rep Owner work for Nicki Nicole.',
        chips: ['Spotify Top Listeners', 'Sign-up', 'Rep Owner'],
      },
      'ar-bandsintown-integration': {
        kicker: 'Technology integration',
        title: 'Bandsintown inside BOM — Bailar o Morir.',
        body: 'A Bandsintown widget integrated into the BOM landing lets fans discover concert dates without leaving the experience: technology serving discovery.',
        chips: ['Bandsintown', 'Integrated widget', 'Concert discovery'],
      },
    },
  },
};

export interface EnBlock {
  kicker?: string;
  title: string;
  body: string;
  cards?: { title: string; body: string }[];
  chips?: string[];
  footnote?: string;
}

export const EN_BB: Record<string, { title?: string; description: string; originLabel: string }> = {
  'bb-somosfiltr': {
    originLabel: 'Central America & Caribbean',
    description: 'A music platform in evolution: Shows, Photo Dump, Moods and CRM.',
  },
  'bb-borondo-world': {
    originLabel: '5020 Records',
    description:
      'A musical universe beyond the album, supported with web work and email communication.',
  },
  'bb-pedro-suarez-vertiz-30': {
    originLabel: 'Peru',
    description:
      'Three favorite songs from a catalog of 14, turned into a personalized card and story.',
  },
  'bb-shakira-fc': {
    originLabel: 'US Latin',
    description:
      'Three connected interactive experiences: trivia, a song line-up and Soccer Cards.',
  },
  'bb-milo-j-lvemc-tour': {
    originLabel: 'US Latin · Peru · Colombia',
    description: 'Fan videos and the adaptation of one experience to different markets.',
  },
  'bb-tombochio-next-star-drop': {
    originLabel: 'Mexico',
    description: 'Fans design merchandise and the community takes part in the vote.',
  },
  'bb-pedro-capo-fulanito': {
    originLabel: 'US Latin',
    description: 'Every fan can customize a character and create their own card.',
  },
  'bb-victor-manuelle-la-parranda': {
    originLabel: 'US Latin',
    description: 'Break the ice, discover music and create a Christmas card.',
  },
  'bb-bom-landing-secreta': {
    title: 'Secret landing',
    originLabel: 'Argentina',
    description: 'Password access and an ephemeral audiovisual narrative.',
  },
  'bb-bom-bailar-o-morir': {
    originLabel: 'Argentina',
    description: 'A music experience that integrates concert dates through Bandsintown.',
  },
  'bb-morphys-club': {
    originLabel: 'Mexico',
    description:
      "Missions, mini-games, character, outfit and accessory customization, and prizes in a gamified experience around Paloma Morphy's universe.",
  },
};
