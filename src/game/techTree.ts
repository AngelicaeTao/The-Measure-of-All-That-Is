import type { SaveV1, TechNode } from './types';
import { TECH_NODES } from '../content/nodes';

export type NodeStatus =
  | 'lit'
  | 'available'
  | 'locked'
  | 'missing-cards'
  | 'insufficient';

export type NodeCheck = {
  status: NodeStatus;
  hasCards: boolean;
  hasNodes: boolean;
  hasResources: boolean;
  missingCards: string[];
  missingNodes: string[];
};

export function getLitNodes(save: SaveV1, eraId = save.eraId): string[] {
  return save.litNodesByEra[String(eraId)] ?? [];
}

export function getEraNodes(eraId: number): TechNode[] {
  return TECH_NODES.filter((node) => node.era === eraId);
}

export function getNodeStatus(node: TechNode, save: SaveV1): NodeCheck {
  const litNodes = getLitNodes(save, node.era);
  const lit = litNodes.includes(node.id);
  const required = node.requires.cardIds ?? [];
  const optional = node.requires.anyOf ?? [];
  const requiredNodes = node.requires.nodes ?? [];
  const missingCards = required.filter((id) => !save.cards[id]);
  const missingNodes = requiredNodes.filter((id) => !litNodes.includes(id));
  const hasRequired = missingCards.length === 0;
  const hasAny = optional.length === 0 || optional.some((id) => save.cards[id]);
  const hasCards = hasRequired && hasAny;
  const hasNodes = missingNodes.length === 0;
  const hasResources =
    save.resources.k >= node.requires.k && save.resources.m >= node.requires.m;

  let status: NodeStatus;
  if (node.era !== save.eraId) status = 'locked';
  else if (lit) status = 'lit';
  else if (!hasNodes) status = 'locked';
  else if (!hasCards) status = 'missing-cards';
  else if (!hasResources) status = 'insufficient';
  else status = 'available';

  return {
    status,
    hasCards,
    hasNodes,
    hasResources,
    missingCards,
    missingNodes,
  };
}

export function canLightNode(node: TechNode, save: SaveV1): boolean {
  return getNodeStatus(node, save).status === 'available';
}

export function getAvailableNodes(save: SaveV1): TechNode[] {
  return getEraNodes(save.eraId).filter((node) => canLightNode(node, save));
}

export function getNodeById(id: string): TechNode | undefined {
  return TECH_NODES.find((node) => node.id === id);
}
