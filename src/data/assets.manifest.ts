/**
 * Verified asset manifest & license register mirror.
 * Full details, attribution strings, and resolution tiers live in:
 * docs/ASSET_LICENSE_REGISTER.md
 */

export type AssetLicenseType =
  | 'Public Domain (NASA)'
  | 'CC0'
  | 'CC BY 4.0'
  | 'SIL OFL 1.1'
  | 'Author / Team Retained';

export interface RegisteredAsset {
  id: string;
  category: 'simulation' | 'planet-texture' | 'font' | 'screenshot' | 'hdri' | '3d-model' | 'audio';
  title: string;
  sourceUrl: string;
  license: AssetLicenseType;
  attributionRequired: boolean;
  attributionText: string | null;
  recommendedFormat: string;
  maxTextureSizePx?: number;
  localPath?: string;
}

const sceneMaps: RegisteredAsset[] = [
  ['moon', 'Lunar relief used on the ring fragment and core'],
  ['jovian', 'Jovian clouds sampled in the imagined interior shader'],
  ['saturn', 'Saturn cloud map'],
  ['ring', 'Saturn radial ring colour and opacity profile'],
  ['earth', 'Earth daytime map for localized cursor reveal'],
  ['stars', 'Stars and Milky Way panorama'],
].map(([id, title]) => ({
  id: 'sss-' + id,
  title,
  category: 'planet-texture' as const,
  sourceUrl: 'https://www.solarsystemscope.com/textures/',
  license: 'CC BY 4.0' as const,
  attributionRequired: true,
  attributionText: 'Adapted from Solar System Scope (https://www.solarsystemscope.com/textures/), CC BY 4.0.',
  recommendedFormat: 'WebP',
  maxTextureSizePx: 2048,
  localPath: '/textures/' + id + '.webp',
}));

export const ASSET_REGISTER: readonly RegisteredAsset[] = [
  ...sceneMaps,
  {
    id: 'nasa-accretion',
    category: 'simulation',
    title: 'Black Hole Accretion Disk Visualization (SVS 13326)',
    sourceUrl: 'https://svs.gsfc.nasa.gov/13326/',
    license: 'Public Domain (NASA)',
    attributionRequired: false,
    attributionText: 'NASA’s Goddard Space Flight Center / Jeremy Schnittman',
    recommendedFormat: 'WebM and WebP poster',
    localPath: '/media/accretion.webm',
  },
  {
    id: 'geist-font',
    category: 'font',
    title: 'Geist Latin (Fontsource distribution)',
    sourceUrl: 'https://vercel.com/font',
    license: 'SIL OFL 1.1',
    attributionRequired: true,
    attributionText: 'SIL Open Font License 1.1 notice bundled at /fonts/OFL.txt.',
    recommendedFormat: 'WOFF2',
    localPath: '/fonts/geist.woff2',
  },
  {
    id: 'trustlens-report-screenshot',
    category: 'screenshot',
    title: 'TrustLens Risk Report Overview (Team Breaking Bugs)',
    sourceUrl: 'https://github.com/MdAsif678/Hackmatrix_Breaking_Bugs/blob/main/docs/screenshots/report-overview.jpg',
    license: 'Author / Team Retained',
    attributionRequired: true,
    attributionText: 'Team Breaking Bugs (HackMatrix) project screenshot, resized to WebP.',
    recommendedFormat: 'WebP',
    localPath: '/images/trustlens-report.webp',
  },
];
