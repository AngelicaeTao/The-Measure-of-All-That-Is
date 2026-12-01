import type { SaveV1, TechNode } from './types';
import { TECH_NODES } from '../content/nodes';

export type NodeStatus = 'lit' | 'available' | 'missing-cards' | 'insufficient';

export type NodeCheck = {
  status: NodeStatus;
  hasCards: boolean;
  hasResources: boolean;
  missingCards: string[];
};

export function getNodeStatus(node: TechNode, save: SaveV1): NodeCheck {
  const lit = save.litNodes.includes(node.id);
  const required = node.requires.cardIds ?? [];
  const optional = node.requires.anyOf ?? [];
  const missingCards = required.filter((id) => !save.cards[id]);
  const hasRequired = missingCards.length === 0;
  const hasAny = optional.length === 0 || optional.some((id) => save.cards[id]);
  const hasCards = hasRequired && hasAny;
  const hasResources =
    save.resources.k >= node.requires.k && save.resources.m >= node.requires.m;

  let status: NodeStatus;
  if (lit) status = 'lit';
  else if (!hasCards) status = 'missing-cards';
  else if (!hasResources) status = 'insufficient';
  else status = 'available';

  return { status, hasCards, hasResources, missingCards };
}

export function canLightNode(node: TechNode, save: SaveV1): boolean {
  return getNodeStatus(node, save).status === 'available';
}

export function getAvailableNodes(save: SaveV1): TechNode[] {
  return TECH_NODES.filter((node) => canLightNode(node, save));
}

export function getNodeById(id: string): TechNode | undefined {
  return TECH_NODES.find((node) => node.id === id);
}
