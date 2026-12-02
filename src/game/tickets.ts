import { FREE_TICKET_INTERVAL } from './types';
import type { SaveV1 } from './types';

export function freeTicketRemaining(
  save: Pick<SaveV1, 'freeTicketAt'>,
  now: number = Date.now(),
): number {
  return Math.max(0, FREE_TICKET_INTERVAL - (now - save.freeTicketAt));
}

export function canClaimFreeTickets(
  save: Pick<SaveV1, 'freeTicketAt'>,
  now: number = Date.now(),
): boolean {
  return now - save.freeTicketAt >= FREE_TICKET_INTERVAL;
}
