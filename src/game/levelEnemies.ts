import type { Enemy, EnemyKind, LevelId, ShotStyle } from './types';

export type EnemyAccessory =
  | 'straw_hat'
  | 'hardhat'
  | 'headband'
  | 'aztec_feather'
  | 'bike_helmet'
  | 'office_tie'
  | 'trucker_cap'
  | 'storm_halo'
  | 'safety_vest'
  | 'chef_hat'
  | 'lily_pad'
  | 'steam_cloud'
  | 'jaguar_band'
  | 'pirate_patch'
  | 'snorkel'
  | 'rainbow_fin'
  | 'bamboo_hat'
  | 'fruit_crown'
  | 'ember_horns'
  | 'royal_crown'
  | 'sunglasses'
  | 'ninja_scarf'
  | 'pixel_visor'
  | 'neon_halo'
  | 'baker_toque'
  | 'moon_crest'
  | 'conductor_cap'
  | 'monocle'
  | 'astro_helmet'
  | 'supreme_crown';

export interface LevelEnemySpec {
  levelId: LevelId;
  levelIndex: number;
  name: string;
  baseKind: EnemyKind;
  isFlying: boolean;
  w: number;
  h: number;
  vx: number;
  accent: string;
  secondary: string;
  accessory: EnemyAccessory;
  hueFilter: string;
  shotStyle: ShotStyle;
}

export const LEVEL_ENEMIES: Record<LevelId, LevelEnemySpec> = {
  // === BORREGO (Niveles 1–10): 10 enemigos únicos ===
  meadow: {
    levelId: 'meadow',
    levelIndex: 1,
    name: 'Lobo Campesino',
    baseKind: 'wolf',
    isFlying: false,
    w: 54,
    h: 38,
    vx: 90,
    accent: '#FACC15',
    secondary: '#A16207',
    accessory: 'straw_hat',
    hueFilter: 'none',
    shotStyle: 'bone',
  },
  warehouse: {
    levelId: 'warehouse',
    levelIndex: 2,
    name: 'Rata Bodeguera',
    baseKind: 'rat',
    isFlying: false,
    w: 40,
    h: 26,
    vx: 76,
    accent: '#FACC15',
    secondary: '#EA580C',
    accessory: 'hardhat',
    hueFilter: 'hue-rotate(15deg) saturate(1.15)',
    shotStyle: 'fork',
  },
  gym: {
    levelId: 'gym',
    levelIndex: 3,
    name: 'Cerdo Pesista',
    baseKind: 'pig',
    isFlying: false,
    w: 48,
    h: 40,
    vx: 58,
    accent: '#EF4444',
    secondary: '#FFFFFF',
    accessory: 'headband',
    hueFilter: 'saturate(1.25) brightness(0.98)',
    shotStyle: 'spiky',
  },
  cdmx: {
    levelId: 'cdmx',
    levelIndex: 4,
    name: 'Águila Azteca',
    baseKind: 'eagle',
    isFlying: true,
    w: 58,
    h: 36,
    vx: 108,
    accent: '#A855F7',
    secondary: '#FDE047',
    accessory: 'aztec_feather',
    hueFilter: 'hue-rotate(-18deg) saturate(1.25)',
    shotStyle: 'chile',
  },
  bikes: {
    levelId: 'bikes',
    levelIndex: 5,
    name: 'Mapache Ciclista',
    baseKind: 'raccoon',
    isFlying: false,
    w: 48,
    h: 34,
    vx: 84,
    accent: '#14B8A6',
    secondary: '#F43F5E',
    accessory: 'bike_helmet',
    hueFilter: 'hue-rotate(135deg) saturate(1.15)',
    shotStyle: 'spiky',
  },
  office: {
    levelId: 'office',
    levelIndex: 6,
    name: 'Rata Godínez',
    baseKind: 'rat',
    isFlying: false,
    w: 42,
    h: 28,
    vx: 88,
    accent: '#DC2626',
    secondary: '#FFFFFF',
    accessory: 'office_tie',
    hueFilter: 'hue-rotate(185deg) contrast(1.08)',
    shotStyle: 'fork',
  },
  trailer: {
    levelId: 'trailer',
    levelIndex: 7,
    name: 'Lobo Trailero',
    baseKind: 'wolf',
    isFlying: false,
    w: 56,
    h: 40,
    vx: 106,
    accent: '#F59E0B',
    secondary: '#1E293B',
    accessory: 'trucker_cap',
    hueFilter: 'hue-rotate(30deg) brightness(0.92)',
    shotStyle: 'taco',
  },
  clouds: {
    levelId: 'clouds',
    levelIndex: 8,
    name: 'Murciélago Rayo',
    baseKind: 'bat',
    isFlying: true,
    w: 48,
    h: 32,
    vx: 102,
    accent: '#38BDF8',
    secondary: '#FEF08A',
    accessory: 'storm_halo',
    hueFilter: 'hue-rotate(-40deg) saturate(1.35)',
    shotStyle: 'spiky',
  },
  orange_racks: {
    levelId: 'orange_racks',
    levelIndex: 9,
    name: 'Mapache de Racks',
    baseKind: 'raccoon',
    isFlying: false,
    w: 48,
    h: 34,
    vx: 94,
    accent: '#F97316',
    secondary: '#FEF08A',
    accessory: 'safety_vest',
    hueFilter: 'sepia(0.35) hue-rotate(-10deg) saturate(1.4)',
    shotStyle: 'chile',
  },
  restaurant: {
    levelId: 'restaurant',
    levelIndex: 10,
    name: 'Cerdo Parrillero',
    baseKind: 'pig',
    isFlying: false,
    w: 50,
    h: 40,
    vx: 82,
    accent: '#FFFFFF',
    secondary: '#DC2626',
    accessory: 'chef_hat',
    hueFilter: 'hue-rotate(-25deg) saturate(1.35) brightness(0.92)',
    shotStyle: 'bbq_sauce',
  },

  // === CAPIBARA (Niveles 11–20): 10 enemigos únicos ===
  swamp: {
    levelId: 'swamp',
    levelIndex: 11,
    name: 'Rana del Pantano',
    baseKind: 'frog',
    isFlying: false,
    w: 44,
    h: 32,
    vx: 68,
    accent: '#86EFAC',
    secondary: '#FDE047',
    accessory: 'lily_pad',
    hueFilter: 'none',
    shotStyle: 'spiky',
  },
  hotsprings: {
    levelId: 'hotsprings',
    levelIndex: 12,
    name: 'Cangrejo Termal',
    baseKind: 'crab',
    isFlying: false,
    w: 48,
    h: 32,
    vx: 66,
    accent: '#E0F2FE',
    secondary: '#FB923C',
    accessory: 'steam_cloud',
    hueFilter: 'hue-rotate(14deg) saturate(1.25)',
    shotStyle: 'fireball',
  },
  jungle: {
    levelId: 'jungle',
    levelIndex: 13,
    name: 'Jaguar Cazador',
    baseKind: 'jaguar',
    isFlying: false,
    w: 56,
    h: 36,
    vx: 112,
    accent: '#22C55E',
    secondary: '#FEF08A',
    accessory: 'jaguar_band',
    hueFilter: 'saturate(1.2)',
    shotStyle: 'bone',
  },
  river: {
    levelId: 'river',
    levelIndex: 14,
    name: 'Caimán Pirata',
    baseKind: 'caiman',
    isFlying: false,
    w: 60,
    h: 34,
    vx: 84,
    accent: '#0F172A',
    secondary: '#EF4444',
    accessory: 'pirate_patch',
    hueFilter: 'hue-rotate(30deg) brightness(0.95)',
    shotStyle: 'fork',
  },
  beach: {
    levelId: 'beach',
    levelIndex: 15,
    name: 'Cangrejo Buzo',
    baseKind: 'crab',
    isFlying: false,
    w: 48,
    h: 32,
    vx: 74,
    accent: '#38BDF8',
    secondary: '#FDE047',
    accessory: 'snorkel',
    hueFilter: 'hue-rotate(165deg) saturate(1.25)',
    shotStyle: 'spiky',
  },
  waterfall: {
    levelId: 'waterfall',
    levelIndex: 16,
    name: 'Tucán Cascada',
    baseKind: 'toucan',
    isFlying: true,
    w: 54,
    h: 34,
    vx: 100,
    accent: '#22D3EE',
    secondary: '#34D399',
    accessory: 'rainbow_fin',
    hueFilter: 'hue-rotate(22deg) saturate(1.2)',
    shotStyle: 'chile',
  },
  bamboo: {
    levelId: 'bamboo',
    levelIndex: 17,
    name: 'Serpiente Zen',
    baseKind: 'snake',
    isFlying: false,
    w: 54,
    h: 24,
    vx: 96,
    accent: '#D97706',
    secondary: '#FEF08A',
    accessory: 'bamboo_hat',
    hueFilter: 'hue-rotate(28deg) saturate(1.1)',
    shotStyle: 'spiky',
  },
  market: {
    levelId: 'market',
    levelIndex: 18,
    name: 'Tucán Frutero',
    baseKind: 'toucan',
    isFlying: true,
    w: 54,
    h: 34,
    vx: 104,
    accent: '#F97316',
    secondary: '#FACC15',
    accessory: 'fruit_crown',
    hueFilter: 'hue-rotate(-32deg) saturate(1.35)',
    shotStyle: 'taco',
  },
  volcano: {
    levelId: 'volcano',
    levelIndex: 19,
    name: 'Jaguar de Magma',
    baseKind: 'jaguar',
    isFlying: false,
    w: 56,
    h: 36,
    vx: 118,
    accent: '#EF4444',
    secondary: '#FDE047',
    accessory: 'ember_horns',
    hueFilter: 'hue-rotate(-40deg) saturate(1.6) contrast(1.1)',
    shotStyle: 'fireball',
  },
  spa_palace: {
    levelId: 'spa_palace',
    levelIndex: 20,
    name: 'Caimán Real',
    baseKind: 'caiman',
    isFlying: false,
    w: 62,
    h: 36,
    vx: 96,
    accent: '#FACC15',
    secondary: '#10B981',
    accessory: 'royal_crown',
    hueFilter: 'hue-rotate(-15deg) saturate(1.35)',
    shotStyle: 'bbq_sauce',
  },

  // === CHEEMS (Niveles 21–30): 10 enemigos únicos ===
  park: {
    levelId: 'park',
    levelIndex: 21,
    name: 'Ardilla Cool',
    baseKind: 'squirrel',
    isFlying: false,
    w: 46,
    h: 34,
    vx: 82,
    accent: '#0F172A',
    secondary: '#EC4899',
    accessory: 'sunglasses',
    hueFilter: 'none',
    shotStyle: 'bone',
  },
  tokyo: {
    levelId: 'tokyo',
    levelIndex: 22,
    name: 'Shiba Ninja',
    baseKind: 'shiba_ninja',
    isFlying: false,
    w: 50,
    h: 38,
    vx: 112,
    accent: '#F43F5E',
    secondary: '#FDE047',
    accessory: 'ninja_scarf',
    hueFilter: 'hue-rotate(15deg) saturate(1.2)',
    shotStyle: 'spiky',
  },
  arcade: {
    levelId: 'arcade',
    levelIndex: 23,
    name: 'Hámster Pixel',
    baseKind: 'hamster',
    isFlying: false,
    w: 42,
    h: 32,
    vx: 84,
    accent: '#22D3EE',
    secondary: '#F472B6',
    accessory: 'pixel_visor',
    hueFilter: 'hue-rotate(165deg) saturate(1.35)',
    shotStyle: 'chile',
  },
  cyber: {
    levelId: 'cyber',
    levelIndex: 24,
    name: 'Dron Neón',
    baseKind: 'robot',
    isFlying: true,
    w: 48,
    h: 36,
    vx: 108,
    accent: '#06B6D4',
    secondary: '#A855F7',
    accessory: 'neon_halo',
    hueFilter: 'hue-rotate(190deg) saturate(1.45)',
    shotStyle: 'fireball',
  },
  bakery: {
    levelId: 'bakery',
    levelIndex: 25,
    name: 'Gato Panadero',
    baseKind: 'cat',
    isFlying: false,
    w: 48,
    h: 36,
    vx: 92,
    accent: '#FFFFFF',
    secondary: '#F59E0B',
    accessory: 'baker_toque',
    hueFilter: 'hue-rotate(25deg) brightness(1.06)',
    shotStyle: 'taco',
  },
  rooftop: {
    levelId: 'rooftop',
    levelIndex: 26,
    name: 'Paloma Lunar',
    baseKind: 'pigeon',
    isFlying: true,
    w: 46,
    h: 30,
    vx: 110,
    accent: '#C084FC',
    secondary: '#FDE047',
    accessory: 'moon_crest',
    hueFilter: 'hue-rotate(210deg) saturate(1.25)',
    shotStyle: 'spiky',
  },
  subway: {
    levelId: 'subway',
    levelIndex: 27,
    name: 'Hámster Maquinista',
    baseKind: 'hamster',
    isFlying: false,
    w: 44,
    h: 32,
    vx: 98,
    accent: '#F97316',
    secondary: '#1E293B',
    accessory: 'conductor_cap',
    hueFilter: 'hue-rotate(-25deg) contrast(1.1)',
    shotStyle: 'fork',
  },
  museum: {
    levelId: 'museum',
    levelIndex: 28,
    name: 'Gato Aristócrata',
    baseKind: 'cat',
    isFlying: false,
    w: 50,
    h: 38,
    vx: 102,
    accent: '#FACC15',
    secondary: '#A855F7',
    accessory: 'monocle',
    hueFilter: 'hue-rotate(285deg) saturate(1.3)',
    shotStyle: 'bone',
  },
  space: {
    levelId: 'space',
    levelIndex: 29,
    name: 'Paloma Astral',
    baseKind: 'pigeon',
    isFlying: true,
    w: 48,
    h: 32,
    vx: 118,
    accent: '#38BDF8',
    secondary: '#E2E8F0',
    accessory: 'astro_helmet',
    hueFilter: 'hue-rotate(175deg) brightness(1.08)',
    shotStyle: 'fireball',
  },
  memeland: {
    levelId: 'memeland',
    levelIndex: 30,
    name: 'Shiba Emperador',
    baseKind: 'shiba_ninja',
    isFlying: false,
    w: 54,
    h: 40,
    vx: 124,
    accent: '#FACC15',
    secondary: '#EF4444',
    accessory: 'supreme_crown',
    hueFilter: 'hue-rotate(-30deg) saturate(1.5) contrast(1.12)',
    shotStyle: 'bbq_sauce',
  },
};

export function getLevelEnemySpec(levelId: LevelId): LevelEnemySpec {
  return LEVEL_ENEMIES[levelId];
}

const INK = '#2A180D';

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawEnemyAccessory(ctx: CanvasRenderingContext2D, e: Enemy, time: number) {
  const acc = e.accessory;
  if (!acc) return;
  const accent = e.accentColor ?? '#FACC15';
  const secondary = e.secondaryColor ?? '#FFFFFF';

  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;

  switch (acc) {
    case 'straw_hat':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(-6, -22, 18, 5, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE68A';
      drawRoundedBox(ctx, -15, -34, 18, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fillRect(-15, -26, 18, 3);
      break;
    case 'hardhat':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(-4, -14, 12, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-18, -15, 28, 4);
      ctx.strokeRect(-18, -15, 28, 4);
      break;
    case 'headband':
    case 'jaguar_band':
      ctx.fillStyle = accent;
      drawRoundedBox(ctx, -19, -15, 34, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(15, -13);
      ctx.lineTo(28, -18 + Math.sin(time * 16) * 4);
      ctx.lineTo(25, -7 + Math.sin(time * 16) * 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'aztec_feather':
    case 'fruit_crown':
      for (const [fx, rot, col] of [
        [-8, -0.45, accent],
        [-1, -0.08, secondary],
        [6, 0.35, '#22C55E'],
      ] as const) {
        ctx.save();
        ctx.translate(fx, -18);
        ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(0, -10, 4.5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      break;
    case 'bike_helmet':
    case 'conductor_cap':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(-2, -16, 13, Math.PI, 0);
      ctx.lineTo(13, -15);
      ctx.lineTo(-18, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fillRect(-18, -16, 11, 4);
      ctx.strokeRect(-18, -16, 11, 4);
      break;
    case 'office_tie':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.lineTo(-6, 4);
      ctx.lineTo(-3, 18);
      ctx.lineTo(-9, 22);
      ctx.lineTo(-15, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'trucker_cap':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(-6, -18, 12, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fillRect(-24, -19, 18, 4.5);
      ctx.strokeRect(-24, -19, 18, 4.5);
      break;
    case 'storm_halo':
    case 'neon_halo':
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, -24 + Math.sin(time * 10) * 2, 18, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'safety_vest':
      ctx.fillStyle = accent;
      drawRoundedBox(ctx, -12, -2, 26, 17, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fillRect(-10, 4, 22, 3.5);
      break;
    case 'chef_hat':
    case 'baker_toque':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(-10, -28, 7, 0, Math.PI * 2);
      ctx.arc(-2, -31, 8, 0, Math.PI * 2);
      ctx.arc(6, -28, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fillRect(-13, -24, 22, 7);
      ctx.strokeRect(-13, -24, 22, 7);
      break;
    case 'lily_pad':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(0, -16, 15, 6, -0.05, 0.25, Math.PI * 1.9);
      ctx.lineTo(0, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(-4, -20, 4.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'steam_cloud':
      ctx.fillStyle = 'rgba(224,242,254,0.88)';
      ctx.beginPath();
      ctx.arc(-6, -24 - Math.sin(time * 8) * 3, 7, 0, Math.PI * 2);
      ctx.arc(4, -28 - Math.cos(time * 7) * 3, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'pirate_patch':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-26, -15);
      ctx.lineTo(10, -11);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-9, -11, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fillRect(-18, -22, 24, 6);
      ctx.strokeRect(-18, -22, 24, 6);
      break;
    case 'snorkel':
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(8, -2);
      ctx.lineTo(16, -2);
      ctx.lineTo(16, -24);
      ctx.stroke();
      ctx.fillStyle = 'rgba(56,189,248,0.65)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      drawRoundedBox(ctx, -15, -14, 18, 9, 3);
      ctx.fill();
      ctx.stroke();
      break;
    case 'rainbow_fin':
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i === 0 ? accent : i === 1 ? secondary : '#F472B6';
        ctx.beginPath();
        ctx.arc(-4 + i * 6, -20 + i * 2, 6, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'bamboo_hat':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-24, -12);
      ctx.lineTo(-2, -29);
      ctx.lineTo(20, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'ember_horns':
      ctx.fillStyle = secondary;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(-20, -32);
      ctx.lineTo(-4, -19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(12, -32);
      ctx.lineTo(-2, -19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'royal_crown':
    case 'supreme_crown':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-16, -18);
      ctx.lineTo(-14, -34);
      ctx.lineTo(-5, -24);
      ctx.lineTo(0, -38);
      ctx.lineTo(6, -24);
      ctx.lineTo(14, -34);
      ctx.lineTo(16, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(0, -24, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'sunglasses':
    case 'pixel_visor':
      ctx.fillStyle = accent;
      drawRoundedBox(ctx, -18, -14, 13, 8, 2);
      ctx.fill();
      ctx.stroke();
      drawRoundedBox(ctx, -3, -14, 13, 8, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fillRect(-16, -12, 4, 3);
      ctx.fillRect(-1, -12, 4, 3);
      break;
    case 'ninja_scarf':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(6, -6);
      ctx.lineTo(30, -14 + Math.sin(time * 18) * 6);
      ctx.lineTo(28, -2 + Math.sin(time * 18) * 6);
      ctx.lineTo(6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'moon_crest':
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(0, -24, 9, 0.35, Math.PI * 1.75);
      ctx.arc(4, -24, 7, Math.PI * 1.75, 0.35, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'monocle':
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-8, -7, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-1, -4);
      ctx.quadraticCurveTo(6, 4, 4, 16);
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillRect(-12, -32, 16, 14);
      ctx.strokeRect(-12, -32, 16, 14);
      ctx.fillRect(-17, -19, 26, 4);
      ctx.strokeRect(-17, -19, 26, 4);
      break;
    case 'astro_helmet':
      ctx.fillStyle = 'rgba(56,189,248,0.28)';
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-4, -4, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(-11, -11, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
  }

  ctx.restore();
}
