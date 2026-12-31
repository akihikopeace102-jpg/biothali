import type { ReactNode } from 'react';
import type { FoodCategory } from '../types/nutrition';

/**
 * One cohesive set of minimal flat illustrations for all 22 foods in
 * `src/data/foods.ts`, the 6 curated fallback snacks, and a generic packaged
 * snack fallback. No emojis, no external requests, no broken paths.
 *
 * Art direction: 1:1 square on soft #F5F5F7, rounded-xl, flat shapes with a
 * small shared palette, no outlines or gradients. Original artwork for BioThali.
 */

const C = {
  bg: '#F5F5F7',
  white: '#FFFFFF',
  plateRing: '#ECECF0',
  shadow: '#E3E3E8',
  leaf: '#1B6B4F',
  leafDark: '#14523D',
  leafMid: '#5FA98C',
  mint: '#CFE5DB',
  wheat: '#E4C07A',
  wheatDark: '#C9964A',
  ragi: '#B98A6B',
  ragiDark: '#8E6448',
  bajra: '#D9C99A',
  bajraDark: '#A99A6E',
  dal: '#E8B23A',
  dalDark: '#B97F1E',
  moong: '#C9C95A',
  moongDark: '#9A9A38',
  chana: '#6B4A32',
  chanaDark: '#4E3422',
  rajma: '#A64B3C',
  rajmaDark: '#7C3328',
  soy: '#C98B4A',
  soyDark: '#9C6530',
  palak: '#3D7A4E',
  palakDark: '#2A5A38',
  methi: '#5C8F4A',
  methiDark: '#3F6B32',
  lemon: '#F2C94C',
  lemonLight: '#F8E28A',
  amla: '#7FA65A',
  amlaLight: '#A9C982',
  guava: '#8FAF5E',
  guavaPink: '#E98787',
  tomato: '#D9584F',
  tomatoDark: '#B93B33',
  onion: '#E9DDEB',
  onionLine: '#C9B6CE',
  eggWhite: '#FFFFFF',
  yolk: '#F0B63C',
  curry: '#D98A3C',
  curryDark: '#B36A24',
  chicken: '#B86A3C',
  chikki: '#C98B3F',
  chikkiLight: '#E4B46C',
  peanut: '#F1D7A4',
  tea: '#C58B52',
  teaLight: '#E2B07C',
  coffee: '#5A3A26',
  coffeeLight: '#7E573C',
  milk: '#FDFDFB',
  glass: '#D7DCE4',
  steel: '#B8BDC6',
  steelDark: '#6E6E73',
  biscuit: '#E2B979',
  biscuitDark: '#B98A45',
  noodle: '#F0C45A',
  noodleDark: '#C99A33',
  drink: '#F08A5D',
  drinkLight: '#F7B08F',
  corn: '#E8B84A',
  cornDark: '#C4902A',
  chip: '#F2CE63',
  chipDark: '#D1A73B',
  pinkMilk: '#E9A7B4',
  red: '#D9534F',
  orange: '#E08A3C',
  green: '#4F9A6A',
};

const VISUAL_IDS = [
  'roti_wheat',
  'rice_white',
  'poha',
  'ragi_roti',
  'bajra_roti',
  'toor_dal',
  'moong_dal',
  'chana_kala',
  'rajma',
  'soy_chunks',
  'palak',
  'methi',
  'lemon',
  'amla',
  'guava',
  'tomato_salad',
  'egg_boiled',
  'chicken_curry',
  'jaggery_til',
  'chai',
  'coffee',
  'milk',
  'demo-001',
  'demo-002',
  'demo-003',
  'demo-004',
  'demo-005',
  'demo-006',
  'snack_generic',
] as const;

export type FoodVisualId = (typeof VISUAL_IDS)[number];

const VISUAL_ID_SET: ReadonlySet<string> = new Set(VISUAL_IDS);

export function hasFoodVisual(id: string): boolean {
  return VISUAL_ID_SET.has(id);
}

function Plate({ cy = 64, rx = 42, ry = 42 }: { cy?: number; rx?: number; ry?: number }) {
  return (
    <>
      <ellipse cx="64" cy={cy + 32} rx={rx * 0.86} ry="7" fill={C.shadow} />
      <ellipse cx="64" cy={cy} rx={rx} ry={ry} fill={C.white} />
      <ellipse cx="64" cy={cy} rx={rx * 0.76} ry={ry * 0.76} fill="none" stroke={C.plateRing} strokeWidth="2" />
    </>
  );
}

function Bowl({ fill = C.steel, rim = C.white }: { fill?: string; rim?: string }) {
  return (
    <>
      <ellipse cx="64" cy="96" rx="36" ry="6" fill={C.shadow} />
      <path d="M22 58 H106 C106 82 88 98 64 98 C40 98 22 82 22 58 Z" fill={fill} />
      <ellipse cx="64" cy="58" rx="42" ry="12" fill={rim} />
      <ellipse cx="64" cy="58" rx="34" ry="8" fill={fill} />
    </>
  );
}

function Steam({ x = 64, y = 12 }: { x?: number; y?: number }) {
  return (
    <g stroke={C.steel} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.75">
      <path d={`M${x - 13} ${y + 18} c-4 -6 4 -9 0 -15`} />
      <path d={`M${x} ${y + 16} c-4 -6 4 -9 0 -15`} />
      <path d={`M${x + 13} ${y + 18} c-4 -6 4 -9 0 -15`} />
    </g>
  );
}

function Leaf({ x = 64, y = 50, rotate = 0 }: { x?: number; y?: number; rotate?: number }) {
  return (
    <path
      d="M0 0 C8 -10 20 -10 24 0 C18 10 8 10 0 0 Z"
      fill={C.leafMid}
      transform={`translate(${x} ${y}) rotate(${rotate})`}
    />
  );
}

function Chip({ x, y, rotate = 0, fill = C.chip }: { x: number; y: number; rotate?: number; fill?: string }) {
  return (
    <rect x={-11} y={-4} width="22" height="8" rx="4" fill={fill} transform={`translate(${x} ${y}) rotate(${rotate})`} />
  );
}

function Packet({ fill, band }: { fill: string; band: string }) {
  return (
    <>
      <ellipse cx="64" cy="104" rx="28" ry="5" fill={C.shadow} />
      <rect x="38" y="24" width="52" height="80" rx="8" fill={fill} />
      <rect x="38" y="24" width="52" height="10" rx="5" fill={band} opacity="0.65" />
      <rect x="46" y="58" width="36" height="22" rx="5" fill={C.white} opacity="0.9" />
      <circle cx="54" cy="69" r="4" fill={C.leaf} />
      <rect x="62" y="65" width="15" height="3" rx="1.5" fill={C.steelDark} />
      <rect x="62" y="71" width="10" height="3" rx="1.5" fill={C.steel} />
    </>
  );
}

function artwork(id: string): ReactNode {
  switch (id) {
    case 'roti_wheat':
      return (
        <>
          <Plate />
          <circle cx="54" cy="58" r="27" fill={C.wheat} />
          <circle cx="66" cy="54" r="27" fill={C.wheatDark} />
          <circle cx="66" cy="54" r="22" fill={C.wheat} />
          <g fill={C.wheatDark} opacity="0.7">
            <ellipse cx="58" cy="46" rx="4" ry="2" />
            <ellipse cx="72" cy="52" rx="4" ry="2" />
            <ellipse cx="63" cy="62" rx="4" ry="2" />
            <ellipse cx="74" cy="64" rx="3" ry="1.5" />
          </g>
        </>
      );
    case 'rice_white':
      return (
        <>
          <Bowl fill={C.steel} rim={C.white} />
          <path d="M34 58 C38 40 90 40 94 58 Z" fill={C.white} />
          <g fill={C.plateRing}>
            <ellipse cx="48" cy="52" rx="5" ry="2.4" />
            <ellipse cx="62" cy="48" rx="5" ry="2.4" />
            <ellipse cx="76" cy="52" rx="5" ry="2.4" />
            <ellipse cx="56" cy="57" rx="5" ry="2.2" />
            <ellipse cx="70" cy="57" rx="5" ry="2.2" />
          </g>
          <Leaf x={78} y={44} rotate={-25} />
        </>
      );
    case 'poha':
      return (
        <>
          <Bowl fill={C.leaf} rim={C.white} />
          <ellipse cx="64" cy="55" rx="30" ry="9" fill={C.dal} />
          <g fill={C.dalDark}>
            <ellipse cx="50" cy="54" rx="4" ry="2" />
            <ellipse cx="64" cy="51" rx="4" ry="2" />
            <ellipse cx="78" cy="55" rx="4" ry="2" />
            <ellipse cx="56" cy="59" rx="4" ry="2" />
            <ellipse cx="72" cy="59" rx="4" ry="2" />
          </g>
          <circle cx="46" cy="48" r="2.5" fill={C.green} />
          <circle cx="69" cy="56" r="2.5" fill={C.green} />
          <circle cx="82" cy="48" r="2.5" fill={C.green} />
          <path d="M86 44 L98 36 L94 48 Z" fill={C.lemon} />
        </>
      );
    case 'ragi_roti':
      return (
        <>
          <Plate />
          <circle cx="54" cy="58" r="27" fill={C.ragiDark} />
          <circle cx="66" cy="54" r="27" fill={C.ragi} />
          <circle cx="66" cy="54" r="22" fill={C.ragi} />
          <g fill={C.ragiDark} opacity="0.55">
            <ellipse cx="58" cy="46" rx="4" ry="2" />
            <ellipse cx="72" cy="53" rx="4" ry="2" />
            <ellipse cx="62" cy="63" rx="4" ry="2" />
            <ellipse cx="76" cy="64" rx="3" ry="1.5" />
          </g>
        </>
      );
    case 'bajra_roti':
      return (
        <>
          <Plate />
          <circle cx="54" cy="58" r="27" fill={C.bajraDark} />
          <circle cx="66" cy="54" r="27" fill={C.bajra} />
          <circle cx="66" cy="54" r="22" fill={C.bajra} />
          <g fill={C.bajraDark} opacity="0.75">
            <circle cx="58" cy="46" r="2" />
            <circle cx="72" cy="52" r="2" />
            <circle cx="62" cy="61" r="2" />
            <circle cx="76" cy="62" r="2" />
            <circle cx="68" cy="44" r="1.6" />
          </g>
        </>
      );
    case 'toor_dal':
      return (
        <>
          <Steam />
          <Bowl fill={C.steel} rim={C.white} />
          <ellipse cx="64" cy="56" rx="30" ry="7" fill={C.dal} />
          <g fill={C.dalDark}>
            <circle cx="52" cy="55" r="2" />
            <circle cx="70" cy="53" r="2" />
            <circle cx="80" cy="58" r="2" />
          </g>
          <circle cx="60" cy="58" r="2.5" fill={C.tomato} />
          <Leaf x={74} y={52} rotate={-15} />
        </>
      );
    case 'moong_dal':
      return (
        <>
          <Steam />
          <Bowl fill={C.leaf} rim={C.white} />
          <ellipse cx="64" cy="56" rx="30" ry="7" fill={C.moong} />
          <g fill={C.moongDark}>
            <circle cx="54" cy="54" r="2" />
            <circle cx="68" cy="58" r="2" />
            <circle cx="78" cy="54" r="2" />
          </g>
          <Leaf x={64} y={49} rotate={-20} />
          <Leaf x={72} y={54} rotate={20} />
        </>
      );
    case 'chana_kala':
      return (
        <>
          <Bowl fill={C.steel} rim={C.white} />
          <ellipse cx="64" cy="55" rx="28" ry="8" fill={C.chanaDark} />
          <g fill={C.chana}>
            <circle cx="48" cy="52" r="6" />
            <circle cx="62" cy="49" r="6" />
            <circle cx="76" cy="52" r="6" />
            <circle cx="54" cy="59" r="6" />
            <circle cx="69" cy="59" r="6" />
          </g>
          <g fill={C.chanaDark} opacity="0.55">
            <circle cx="50" cy="50" r="1.8" />
            <circle cx="64" cy="47" r="1.8" />
            <circle cx="71" cy="57" r="1.8" />
          </g>
        </>
      );
    case 'rajma':
      return (
        <>
          <Bowl fill={C.steel} rim={C.white} />
          <ellipse cx="64" cy="55" rx="28" ry="8" fill={C.rajmaDark} />
          <g fill={C.rajma}>
            <path d="M42 53 C42 47 52 47 54 52 C56 57 46 59 42 53 Z" />
            <path d="M58 49 C60 44 70 45 70 50 C70 55 60 55 58 49 Z" />
            <path d="M72 55 C74 50 84 51 83 57 C82 62 72 61 72 55 Z" />
            <path d="M51 61 C53 56 63 57 63 62 C63 67 53 67 51 61 Z" />
            <path d="M66 62 C68 58 77 58 77 63 C77 68 68 67 66 62 Z" />
          </g>
        </>
      );
    case 'soy_chunks':
      return (
        <>
          <Steam />
          <Bowl fill={C.leaf} rim={C.white} />
          <g fill={C.soy}>
            <rect x="40" y="47" width="16" height="11" rx="4" transform="rotate(-12 48 52)" />
            <rect x="58" y="44" width="16" height="11" rx="4" transform="rotate(8 66 50)" />
            <rect x="76" y="49" width="15" height="10" rx="4" transform="rotate(-6 84 54)" />
            <rect x="50" y="56" width="15" height="10" rx="4" transform="rotate(6 58 61)" />
            <rect x="68" y="57" width="15" height="10" rx="4" transform="rotate(-8 76 62)" />
          </g>
          <g fill={C.soyDark} opacity="0.5">
            <circle cx="48" cy="52" r="1.5" />
            <circle cx="66" cy="50" r="1.5" />
            <circle cx="58" cy="61" r="1.5" />
          </g>
          <Leaf x={84} y={44} rotate={-30} />
        </>
      );
    case 'palak':
      return (
        <>
          <Steam />
          <Bowl fill={C.leaf} rim={C.white} />
          <ellipse cx="64" cy="56" rx="30" ry="7" fill={C.palak} />
          <path d="M42 55 C52 50 74 50 86 56" stroke={C.leafMid} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="64" cy="54" r="3" fill={C.white} opacity="0.85" />
          <Leaf x={48} y={51} rotate={-25} />
        </>
      );
    case 'methi':
      return (
        <>
          <Steam />
          <Bowl fill={C.steel} rim={C.white} />
          <ellipse cx="64" cy="56" rx="30" ry="7" fill={C.methi} />
          <g fill={C.methiDark}>
            <ellipse cx="52" cy="53" rx="5" ry="2.4" transform="rotate(-20 52 53)" />
            <ellipse cx="64" cy="51" rx="5" ry="2.4" transform="rotate(10 64 51)" />
            <ellipse cx="76" cy="55" rx="5" ry="2.4" transform="rotate(-10 76 55)" />
            <ellipse cx="58" cy="59" rx="5" ry="2.2" transform="rotate(15 58 59)" />
            <ellipse cx="72" cy="60" rx="5" ry="2.2" transform="rotate(-15 72 60)" />
          </g>
          <circle cx="68" cy="54" r="2.4" fill={C.lemonLight} />
        </>
      );
    case 'lemon':
      return (
        <>
          <ellipse cx="64" cy="100" rx="34" ry="6" fill={C.shadow} />
          <circle cx="48" cy="64" r="26" fill={C.lemon} />
          <circle cx="48" cy="64" r="20" fill={C.lemonLight} />
          <g stroke={C.lemon} strokeWidth="2.5" strokeLinecap="round">
            <path d="M48 64 L48 46" />
            <path d="M48 64 L64 56" />
            <path d="M48 64 L64 72" />
            <path d="M48 64 L48 82" />
            <path d="M48 64 L32 72" />
            <path d="M48 64 L32 56" />
          </g>
          <path d="M74 48 C88 38 104 44 100 58 C96 72 78 72 72 62 Z" fill={C.lemon} />
          <path d="M78 51 C88 44 98 48 96 58 C93 66 82 66 78 60 Z" fill={C.lemonLight} />
          <Leaf x={88} y={38} rotate={-30} />
        </>
      );
    case 'amla':
      return (
        <>
          <ellipse cx="64" cy="102" rx="34" ry="6" fill={C.shadow} />
          <circle cx="48" cy="66" r="25" fill={C.amla} />
          <circle cx="42" cy="58" r="8" fill={C.amlaLight} opacity="0.8" />
          <circle cx="80" cy="70" r="23" fill={C.amla} />
          <circle cx="74" cy="63" r="7" fill={C.amlaLight} opacity="0.8" />
          <path d="M48 41 L48 32" stroke={C.leafDark} strokeWidth="3" strokeLinecap="round" />
          <path d="M80 47 L80 38" stroke={C.leafDark} strokeWidth="3" strokeLinecap="round" />
          <Leaf x={74} y={34} rotate={-25} />
          <Leaf x={42} y={30} rotate={-15} />
        </>
      );
    case 'guava':
      return (
        <>
          <ellipse cx="64" cy="102" rx="34" ry="6" fill={C.shadow} />
          <path d="M36 64 C36 42 56 34 72 40 C90 46 96 64 88 82 C80 98 48 100 40 84 C36 76 36 70 36 64 Z" fill={C.guava} />
          <path d="M64 56 C74 46 90 52 90 66 C90 80 78 90 68 86 C58 82 56 64 64 56 Z" fill={C.guavaPink} />
          <path d="M64 56 L64 36" stroke={C.leafDark} strokeWidth="3" strokeLinecap="round" />
          <Leaf x={70} y={36} rotate={-25} />
          <g fill={C.leafDark} opacity="0.5">
            <circle cx="70" cy="66" r="1.8" />
            <circle cx="78" cy="72" r="1.8" />
            <circle cx="72" cy="78" r="1.8" />
          </g>
        </>
      );
    case 'tomato_salad':
      return (
        <>
          <Plate cy={68} rx={44} ry={34} />
          <path d="M38 54 C44 42 58 46 62 58 C52 64 42 62 38 54 Z" fill={C.tomato} />
          <path d="M62 50 C70 40 86 44 88 58 C78 64 66 60 62 50 Z" fill={C.tomatoDark} />
          <path d="M48 72 C54 60 72 62 76 76 C66 84 52 82 48 72 Z" fill={C.tomato} />
          <g fill="none" stroke={C.onion} strokeWidth="5">
            <ellipse cx="88" cy="74" rx="12" ry="8" transform="rotate(-18 88 74)" />
            <ellipse cx="88" cy="74" rx="6" ry="4" transform="rotate(-18 88 74)" stroke={C.onionLine} />
            <ellipse cx="36" cy="72" rx="10" ry="7" transform="rotate(22 36 72)" />
          </g>
          <Leaf x={62} y={66} rotate={-20} />
          <Leaf x={70} y={70} rotate={25} />
        </>
      );
    case 'egg_boiled':
      return (
        <>
          <Plate />
          <ellipse cx="52" cy="64" rx="22" ry="27" fill={C.white} stroke={C.plateRing} strokeWidth="2" />
          <ellipse cx="76" cy="62" rx="22" ry="27" fill={C.white} stroke={C.plateRing} strokeWidth="2" transform="rotate(12 76 62)" />
          <circle cx="52" cy="64" r="11" fill={C.yolk} />
          <circle cx="78" cy="62" r="11" fill={C.yolk} />
          <circle cx="48" cy="60" r="3" fill={C.white} opacity="0.45" />
          <circle cx="74" cy="58" r="3" fill={C.white} opacity="0.45" />
        </>
      );
    case 'chicken_curry':
      return (
        <>
          <Steam />
          <Bowl fill={C.steel} rim={C.white} />
          <ellipse cx="64" cy="56" rx="30" ry="7" fill={C.curry} />
          <g fill={C.chicken}>
            <ellipse cx="52" cy="53" rx="8" ry="5" transform="rotate(-12 52 53)" />
            <ellipse cx="68" cy="50" rx="8" ry="5" transform="rotate(10 68 50)" />
            <ellipse cx="78" cy="57" rx="7" ry="4.5" transform="rotate(-8 78 57)" />
          </g>
          <circle cx="60" cy="59" r="2.4" fill={C.curryDark} />
          <Leaf x={62} y={48} rotate={-20} />
          <Leaf x={70} y={52} rotate={25} />
        </>
      );
    case 'jaggery_til':
      return (
        <>
          <ellipse cx="64" cy="102" rx="36" ry="6" fill={C.shadow} />
          <rect x="32" y="48" width="34" height="32" rx="7" fill={C.chikki} transform="rotate(-10 49 64)" />
          <rect x="60" y="42" width="36" height="34" rx="7" fill={C.chikkiLight} transform="rotate(8 78 59)" />
          <rect x="58" y="68" width="34" height="26" rx="6" fill={C.chikki} transform="rotate(-4 75 81)" />
          <g fill={C.peanut}>
            <circle cx="44" cy="56" r="3" />
            <circle cx="54" cy="68" r="3" />
            <circle cx="76" cy="51" r="3" />
            <circle cx="85" cy="62" r="3" />
            <circle cx="70" cy="58" r="2.5" />
            <circle cx="68" cy="80" r="3" />
            <circle cx="82" cy="84" r="3" />
          </g>
          <g fill={C.chikki} opacity="0.5">
            <circle cx="48" cy="68" r="2" />
            <circle cx="88" cy="50" r="2" />
          </g>
        </>
      );
    case 'chai':
      return (
        <>
          <Steam x={64} y={12} />
          <ellipse cx="64" cy="104" rx="32" ry="6" fill={C.shadow} />
          <ellipse cx="64" cy="96" rx="30" ry="6" fill={C.white} />
          <path d="M40 42 H88 L84 92 C84 96 76 98 64 98 C52 98 44 96 44 92 Z" fill={C.glass} />
          <path d="M43 54 H85 L82 90 C82 94 75 96 64 96 C53 96 46 94 46 90 Z" fill={C.tea} />
          <ellipse cx="64" cy="54" rx="21" ry="4.5" fill={C.teaLight} />
          <path d="M50 64 C54 68 58 68 62 64" stroke={C.teaLight} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
        </>
      );
    case 'coffee':
      return (
        <>
          <Steam x={60} y={12} />
          <ellipse cx="64" cy="102" rx="34" ry="6" fill={C.shadow} />
          <ellipse cx="62" cy="95" rx="30" ry="6" fill={C.white} />
          <path d="M34 44 H82 V80 C82 92 52 92 36 82 Z" fill={C.white} stroke={C.glass} strokeWidth="2" />
          <path d="M36 46 H80 V58 C70 64 48 64 36 58 Z" fill={C.coffeeLight} />
          <ellipse cx="58" cy="46" rx="22" ry="5" fill={C.coffee} />
          <path d="M82 54 C98 54 98 80 80 80" fill="none" stroke={C.glass} strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case 'milk':
      return (
        <>
          <ellipse cx="64" cy="102" rx="28" ry="6" fill={C.shadow} />
          <path d="M42 28 H86 L80 94 C80 98 72 100 64 100 C56 100 48 98 48 94 Z" fill={C.glass} />
          <path d="M46 44 H82 L78 92 C78 96 71 98 64 98 C57 98 50 96 50 92 Z" fill={C.milk} />
          <ellipse cx="64" cy="44" rx="18" ry="4" fill={C.white} />
          <path d="M56 56 C56 66 58 76 60 88" stroke={C.glass} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.7" />
        </>
      );
    case 'demo-001':
      return (
        <>
          <ellipse cx="64" cy="102" rx="36" ry="6" fill={C.shadow} />
          <rect x="30" y="44" width="44" height="44" rx="8" fill={C.biscuit} transform="rotate(-10 52 66)" />
          <rect x="54" y="40" width="44" height="44" rx="8" fill={C.biscuitDark} transform="rotate(8 76 62)" />
          <rect x="58" y="44" width="36" height="36" rx="6" fill={C.biscuit} transform="rotate(8 76 62)" />
          <g fill={C.biscuitDark}>
            <circle cx="42" cy="58" r="2.4" />
            <circle cx="54" cy="54" r="2.4" />
            <circle cx="50" cy="70" r="2.4" />
            <circle cx="38" cy="74" r="2.4" />
          </g>
          <g fill={C.biscuitDark} transform="rotate(8 76 62)">
            <circle cx="69" cy="54" r="2.4" />
            <circle cx="81" cy="54" r="2.4" />
            <circle cx="69" cy="66" r="2.4" />
            <circle cx="81" cy="66" r="2.4" />
            <circle cx="75" cy="60" r="2.4" />
          </g>
        </>
      );
    case 'demo-002':
      return (
        <>
          <Packet fill={C.red} band={C.tomatoDark} />
          <g fill="none" stroke={C.noodle} strokeWidth="5" strokeLinecap="round">
            <path d="M18 108 C22 94 34 94 38 106 C42 94 54 94 58 106 C62 94 74 94 78 106 C82 94 94 94 98 106" />
            <path d="M22 116 C28 106 38 106 42 114 C48 106 58 106 62 114 C68 106 78 106 82 114" stroke={C.noodleDark} strokeWidth="3" />
          </g>
        </>
      );
    case 'demo-003':
      return (
        <>
          <ellipse cx="64" cy="102" rx="28" ry="6" fill={C.shadow} />
          <rect x="40" y="28" width="48" height="72" rx="10" fill={C.glass} />
          <rect x="44" y="44" width="40" height="52" rx="7" fill={C.drink} />
          <ellipse cx="64" cy="44" rx="20" ry="4.5" fill={C.drinkLight} />
          <path d="M74 26 L86 8" stroke={C.tomatoDark} strokeWidth="4" strokeLinecap="round" />
          <circle cx="56" cy="62" r="4" fill={C.white} opacity="0.35" />
          <circle cx="72" cy="76" r="3" fill={C.white} opacity="0.35" />
          <rect x="53" y="24" width="22" height="8" rx="4" fill={C.tomatoDark} />
        </>
      );
    case 'demo-004':
      return (
        <>
          <Bowl fill={C.steel} rim={C.white} />
          <ellipse cx="64" cy="54" rx="30" ry="8" fill={C.milk} />
          <g fill={C.corn}>
            <ellipse cx="48" cy="50" rx="7" ry="4" transform="rotate(-18 48 50)" />
            <ellipse cx="62" cy="47" rx="7" ry="4" transform="rotate(12 62 47)" />
            <ellipse cx="77" cy="50" rx="7" ry="4" transform="rotate(-8 77 50)" />
            <ellipse cx="54" cy="58" rx="7" ry="4" transform="rotate(15 54 58)" />
            <ellipse cx="70" cy="58" rx="7" ry="4" transform="rotate(-14 70 58)" />
          </g>
          <g fill={C.cornDark} opacity="0.6">
            <circle cx="50" cy="50" r="1.5" />
            <circle cx="64" cy="48" r="1.5" />
            <circle cx="74" cy="57" r="1.5" />
          </g>
          <path d="M84 38 L100 30 L94 46 Z" fill={C.white} opacity="0.7" />
        </>
      );
    case 'demo-005':
      return (
        <>
          <Packet fill={C.dal} band={C.chipDark} />
          <g>
            <Chip x={48} y={100} rotate={-12} />
            <Chip x={66} y={104} rotate={8} fill={C.chipDark} />
            <Chip x={82} y={98} rotate={22} />
            <Chip x={58} y={92} rotate={-24} fill={C.chipDark} />
          </g>
        </>
      );
    case 'demo-006':
      return (
        <>
          <ellipse cx="64" cy="102" rx="28" ry="6" fill={C.shadow} />
          <rect x="42" y="34" width="44" height="66" rx="9" fill={C.white} stroke={C.glass} strokeWidth="2" />
          <rect x="42" y="52" width="44" height="32" fill={C.pinkMilk} />
          <rect x="54" y="22" width="20" height="14" rx="4" fill={C.leaf} />
          <path d="M70 22 L82 6" stroke={C.tomato} strokeWidth="4" strokeLinecap="round" />
          <rect x="46" y="56" width="36" height="14" rx="4" fill={C.white} opacity="0.85" />
          <circle cx="54" cy="63" r="3" fill={C.pinkMilk} />
          <circle cx="64" cy="63" r="3" fill={C.drink} />
          <circle cx="74" cy="63" r="3" fill={C.pinkMilk} />
        </>
      );
    case 'snack_generic':
    default:
      return <Packet fill={C.dal} band={C.dalDark} />;
  }
}

/**
 * Category artwork for IFCT 2017 and custom foods that do not have their own
 * illustration. Reuses the same flat shapes and palette as the core foods.
 */
function categoryArtwork(category: FoodCategory): ReactNode {
  switch (category) {
    case 'grain':
      return artwork('rice_white');
    case 'legume':
      return artwork('toor_dal');
    case 'green':
      return artwork('palak');
    case 'enhancer':
      return artwork('lemon');
    case 'vegetable':
      return artwork('tomato_salad');
    case 'fruit':
      return artwork('guava');
    case 'dairy':
      return artwork('milk');
    case 'animal':
      return artwork('egg_boiled');
    case 'fish':
      return (
        <>
          <Plate />
          <path d="M32 62 C42 44 72 44 86 60 C72 78 42 80 32 62 Z" fill={C.orange} />
          <path d="M84 60 L104 46 L99 62 L104 78 Z" fill={C.orange} />
          <path d="M42 58 C52 50 68 50 78 58" stroke={C.tomatoDark} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="64" cy="59" r="2.6" fill={C.coffee} />
          <Leaf x={50} y={76} rotate={20} />
        </>
      );
    case 'nut_seed':
      return artwork('jaggery_til');
    case 'fat':
      return (
        <>
          <ellipse cx="64" cy="102" rx="32" ry="6" fill={C.shadow} />
          <Bowl fill={C.steel} rim={C.white} />
          <ellipse cx="64" cy="56" rx="28" ry="8" fill={C.lemon} />
          <ellipse cx="64" cy="54" rx="22" ry="5.5" fill={C.lemonLight} />
          <circle cx="56" cy="52" r="3" fill={C.white} opacity="0.7" />
        </>
      );
    case 'spice':
      return (
        <>
          <ellipse cx="64" cy="102" rx="32" ry="6" fill={C.shadow} />
          <Bowl fill={C.steel} rim={C.white} />
          <path d="M36 58 C40 42 52 38 64 38 C76 38 88 42 92 58 Z" fill={C.tomato} />
          <path d="M44 54 C48 44 56 42 64 42 C72 42 80 44 84 54 Z" fill={C.orange} opacity="0.75" />
          <Leaf x={64} y={38} rotate={-20} />
        </>
      );
    case 'sweetener':
      return artwork('jaggery_til');
    case 'fortified_or_misc':
      return artwork('poha');
    case 'beverage':
      return artwork('chai');
    default:
      return artwork('snack_generic');
  }
}

export interface FoodVisualProps {
  id: string;
  name: string;
  /** Used for IFCT and custom foods that have no dedicated illustration. */
  category?: FoodCategory;
  className?: string;
  decorative?: boolean;
}

/**
 * Square flat food illustration on soft #F5F5F7. Known ids get their own art;
 * IFCT and custom foods fall back to art for their food group; unknown ids
 * without a category fall back to the generic snack packet so nothing breaks.
 */
export function FoodVisual({ id, name, category, className, decorative = false }: FoodVisualProps) {
  const labelProps = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img' as const, 'aria-label': name };

  const content = hasFoodVisual(id)
    ? artwork(id)
    : category
      ? categoryArtwork(category)
      : artwork('snack_generic');

  return (
    <svg
      viewBox="0 0 128 128"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      className={className ?? 'block aspect-square w-full rounded-xl'}
      {...labelProps}
    >
      {!decorative ? <title>{name}</title> : null}
      <rect width="128" height="128" rx="20" fill={C.bg} />
      {content}
    </svg>
  );
}
