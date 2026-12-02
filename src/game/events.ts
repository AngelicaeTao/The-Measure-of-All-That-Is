import type { SaveV1 } from './types';
import { getLitNodes } from './techTree';
import {
  getEraEvents,
  getEvent,
  type EventOption,
  type EventRequirement,
  type HistoryEvent,
} from '../content/events';

export function hasEventRequirement(
  save: SaveV1,
  requirement?: EventRequirement,
): boolean {
  if (!requirement) return true;
  const cards = requirement.cards ?? [];
  const nodes = requirement.nodes ?? [];
  return (
    cards.every((id) => Boolean(save.cards[id])) &&
    nodes.every((id) => getLitNodes(save).includes(id))
  );
}

export function isEventUnlocked(save: SaveV1, event: HistoryEvent): boolean {
  return (
    event.era === save.eraId &&
    !save.events.resolved.includes(event.id) &&
    hasEventRequirement(save, event.requires)
  );
}

export function isEventOptionAvailable(
  save: SaveV1,
  option: EventOption,
): boolean {
  if (!hasEventRequirement(save, option.requires)) return false;
  const resources = option.effect.resources;
  if (!resources) return true;
  return (
    save.resources.k >= Math.max(0, -(resources.k ?? 0)) &&
    save.resources.m >= Math.max(0, -(resources.m ?? 0)) &&
    save.resources.i >= Math.max(0, -(resources.i ?? 0))
  );
}

export function getPendingEvents(save: SaveV1): HistoryEvent[] {
  return save.events.pending.flatMap((id) => {
    const event = getEvent(id);
    return event ? [event] : [];
  });
}

export function getNextEvent(save: SaveV1): HistoryEvent | undefined {
  return getEraEvents(save.eraId).find((event) => isEventUnlocked(save, event));
}
