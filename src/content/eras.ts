import type { Era } from '../game/types';

export const ERA1: Era = {
  id: 1,
  name: '蒙昧时代',
  subtitle: '火、语言、石器',
  intro: '遗忘之雾散去，人类从洞穴与篝火旁重新开始。先记住火，再记住彼此。',
  palette: {
    skyTop: '#221910',
    skyBottom: '#4a3423',
    ground: '#3a2a1d',
    accent: '#c79a52',
  },
  baseProduction: { k: 2, m: 1, i: 0.5 },
  nodeTarget: 6,
};

export const ERA2: Era = {
  id: 2,
  name: '青铜时代',
  subtitle: '文字、轮子、历法',
  intro: '炉火映出金属的光泽，符号将被刻下，时间与道路开始拥有新的尺度。',
  palette: {
    skyTop: '#142329',
    skyBottom: '#395c59',
    ground: '#243d37',
    accent: '#83b49c',
  },
  baseProduction: { k: 3, m: 2, i: 1 },
  nodeTarget: 6,
};

export const ERA3: Era = {
  id: 3,
  name: '铁器时代',
  subtitle: '铁、字母、钱币与轴心',
  intro:
    '铁从炉渣里被反复锻打出来，字母把声音拆成符号，钱币让陌生人也能够交易。城邦与学园之间，人开始追问自己应当怎样活。',
  palette: {
    skyTop: '#1a1714',
    skyBottom: '#49504f',
    ground: '#302b26',
    accent: '#cc7a45',
  },
  baseProduction: { k: 5, m: 3.5, i: 1.5 },
  nodeTarget: 6,
};

export const ERA4: Era = {
  id: 4,
  name: '帝国时代',
  subtitle: '丝路、纸、法与天',
  intro:
    '道路把帝国缝在一起，纸把文书送进每一个县衙。驼队穿过沙漠，把丝绸、宗教与算术一起带到远方；天下第一次被想象成一个可以被治理的整体。',
  palette: {
    skyTop: '#1c1512',
    skyBottom: '#5a4632',
    ground: '#3a2d20',
    accent: '#d8a24a',
  },
  baseProduction: { k: 8, m: 5, i: 3 },
  nodeTarget: 6,
};

export const ERAS: Era[] = [ERA1, ERA2, ERA3, ERA4];

export function getEraById(id: number): Era {
  return ERAS.find((era) => era.id === id) ?? ERA1;
}

export function getNextEra(id: number): Era | null {
  return ERAS.find((era) => era.id === id + 1) ?? null;
}
