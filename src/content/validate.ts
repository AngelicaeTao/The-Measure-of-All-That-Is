import { ALL_CARDS, CARD_MAP } from './cards';
import { TECH_NODES } from './nodes';
import { SCENE_PROPS } from './sceneProps';
import { CATEGORIES } from '../game/types';

export function validateContent(): string[] {
  const errors: string[] = [];
  const cardIds = new Set<string>();
  const propIds = new Set(SCENE_PROPS.map((prop) => prop.id));

  for (const card of ALL_CARDS) {
    if (cardIds.has(card.id)) {
      errors.push(`卡片 id 重复：${card.id}`);
    }
    cardIds.add(card.id);

    if (card.propId && !propIds.has(card.propId)) {
      errors.push(`卡片 ${card.id} 引用了不存在的场景道具：${card.propId}`);
    }

    for (const partnerId of card.synergy ?? []) {
      const partner = CARD_MAP.get(partnerId);
      if (!partner) {
        errors.push(`卡片 ${card.id} 的协同对象不存在：${partnerId}`);
        continue;
      }
      if (!(partner.synergy ?? []).includes(card.id)) {
        errors.push(`协同关系未双向声明：${card.id} → ${partnerId}`);
      }
    }
  }

  for (const category of CATEGORIES) {
    const count = ALL_CARDS.filter((card) => card.category === category).length;
    if (count !== 4) {
      errors.push(`门类 ${category} 的样张数量应为 4，实际 ${count}`);
    }
  }

  const nodeIds = new Set<string>();
  for (const node of TECH_NODES) {
    if (nodeIds.has(node.id)) {
      errors.push(`节点 id 重复：${node.id}`);
    }
    nodeIds.add(node.id);

    for (const cardId of [
      ...(node.requires.cardIds ?? []),
      ...(node.requires.anyOf ?? []),
    ]) {
      if (!cardIds.has(cardId)) {
        errors.push(`节点 ${node.id} 引用了不存在的卡片：${cardId}`);
      }
    }

    if (node.unlocksProp && !propIds.has(node.unlocksProp)) {
      errors.push(`节点 ${node.id} 引用了不存在的场景道具：${node.unlocksProp}`);
    }
  }

  for (const prop of SCENE_PROPS) {
    if (prop.sourceCards.length === 0) {
      errors.push(`场景道具 ${prop.id} 没有来源卡`);
    }
    for (const cardId of prop.sourceCards) {
      if (!cardIds.has(cardId)) {
        errors.push(`场景道具 ${prop.id} 引用了不存在的卡片：${cardId}`);
      }
    }
    if (prop.upgradeByNode && !nodeIds.has(prop.upgradeByNode)) {
      errors.push(`场景道具 ${prop.id} 引用了不存在的节点：${prop.upgradeByNode}`);
    }
  }

  return errors;
}
