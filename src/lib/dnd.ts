export const ABILITY_LABELS = {
  str: { zh: '力量', en: 'STR' },
  dex: { zh: '敏捷', en: 'DEX' },
  con: { zh: '体质', en: 'CON' },
  int: { zh: '智力', en: 'INT' },
  wis: { zh: '感知', en: 'WIS' },
  cha: { zh: '魅力', en: 'CHA' },
} as const;

export type AbilityKey = keyof typeof ABILITY_LABELS;

/** 3E 属性调整值：(属性 - 10) / 2 向下取整 */
export function modifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function signed(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

export function totalLevel(classes: { level: number }[]): number {
  return classes.reduce((sum, c) => sum + c.level, 0);
}

/** 「法师 5 / 奥秘学者 2」 */
export function classLine(classes: { name: string; level: number }[]): string {
  return classes.map((c) => `${c.name} ${c.level}`).join(' / ');
}

/** 阶段成长的分类，决定页面上的分组顺序 */
export const GAIN_KINDS = ['等级', '种族', '属性', '生命与防御', '攻击', '职业能力', '专长', '法术', '装备', '神性'] as const;
