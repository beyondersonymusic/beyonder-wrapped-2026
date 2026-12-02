/**
 * Reglas de publicación: convierten el registro interno en datos públicos.
 * Se ejecuta en Node (plugin de Vite, scripts y pruebas); nunca en el navegador.
 */
import { EN_BB, EN_ENTRY, EN_MEMBER, EN_REGION } from './en.ts';
import type {
  BeyondBordersEntry,
  EditorialEntry,
  GroupMember,
  PublicBeyondBordersProject,
  PublicHighlight,
  PublicRegionEditorial,
  PublicationEvidence,
  RegionEditorial,
} from '../../types/editorial';

/** Regla de visibilidad (fase 04): evidencia de publicación o de entrega confirmada. */
export const isPublishable = (e: PublicationEvidence) =>
  e === 'source-confirmed' || e === 'live-url' || e === 'delivered';

const verifiedLink = (url?: string, check?: { status: number }, show?: boolean) =>
  url && check?.status === 200 && show !== false ? url : undefined;

export function isEntryVisible(entry: EditorialEntry) {
  if (!isPublishable(entry.evidence)) return false;
  // Una agrupación necesita al menos un miembro confirmado.
  if (entry.members && !entry.members.some((m: GroupMember) => isPublishable(m.evidence)))
    return false;
  return true;
}

export function toPublicHighlight(e: EditorialEntry): PublicHighlight {
  const members = e.members
    ?.filter((m) => isPublishable(m.evidence))
    .map((m) => ({
      artist: m.artist,
      title: m.title,
      ...(EN_MEMBER[m.title] ? { titleEn: EN_MEMBER[m.title] } : {}),
      ...(m.link ? { link: m.link } : {}),
    }));
  const link = verifiedLink(e.url, e.linkCheck, e.showLink);
  return {
    id: e.id,
    kind: e.kind,
    period: e.period,
    ...(e.artist ? { artist: e.artist } : {}),
    title: e.title,
    description: e.description,
    ...(e.image ? { image: e.image } : {}),
    ...(link ? { link } : {}),
    ...(e.featured ? { featured: true } : {}),
    ...(e.tags?.length ? { tags: e.tags } : {}),
    ...(members?.length ? { members } : {}),
    ...(EN_ENTRY[e.id] ? { en: EN_ENTRY[e.id] } : {}),
  };
}

export function toPublicRegion(region: RegionEditorial): PublicRegionEditorial {
  const visible = region.entries.filter(isEntryVisible).map(toPublicHighlight);
  // Destacados primero, conservando el orden editorial.
  visible.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const en = EN_REGION[region.entries[0].region];
  const blocks = (region.blocks ?? []).map((b) => ({
    ...b,
    ...(en.blocks?.[b.id] ? { en: en.blocks[b.id] } : {}),
  }));
  return {
    intro: region.intro,
    introEn: { headline: en.headline, subhead: en.subhead },
    highlights: visible,
    blocks,
  };
}

export const isBeyondBordersVisible = (e: BeyondBordersEntry) =>
  !!e.authorizedException || (isPublishable(e.evidence) && !e.blockedReason);

export function toPublicBeyondBorders(list: BeyondBordersEntry[]): PublicBeyondBordersProject[] {
  return list.filter(isBeyondBordersVisible).map((e) => {
    const link = verifiedLink(e.url, e.linkCheck, e.showLink);
    return {
      id: e.id,
      title: e.title,
      ...(e.artist ? { artist: e.artist } : {}),
      originLabel: e.originLabel,
      excludeIn: e.excludeIn,
      capability: e.capability,
      description: e.description,
      ...(e.image ? { image: e.image } : {}),
      ...(link ? { link } : {}),
      ...(e.inDevelopment ? { inDevelopment: true } : {}),
      ...(EN_BB[e.id] ? { en: EN_BB[e.id] } : {}),
    };
  });
}
