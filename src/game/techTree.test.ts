import { describe, expect, it } from 'vitest';
import { canLightNode, getNodeStatus, getAvailableNodes } from './techTree';
import { createNewSave } from './save';
import { TECH_NODES } from '../content/nodes';
import type { OwnedCard } from './types';

const owned = (): OwnedCard => ({ count: 1, level: 1, adopted: false });
const node = (id: string) => TECH_NODES.find((item) => item.id === id)!;

describe('tech tree', () => {
  it('reports missing cards before resources', () => {
    const save = createNewSave(1_000);
    const check = getNodeStatus(node('n1_01'), save);
    expect(check.status).toBe('missing-cards');
    expect(check.missingCards).toEqual(['sci_fire']);
  });

  it('reports insufficient resources when cards are owned', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = owned();
    const check = getNodeStatus(node('n1_01'), save);
    expect(check.status).toBe('insufficient');
    expect(canLightNode(node('n1_01'), save)).toBe(false);
  });

  it('becomes available when cards and resources are present', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = owned();
    save.resources = { k: 120, m: 30, i: 0 };
    const check = getNodeStatus(node('n1_01'), save);
    expect(check.status).toBe('available');
    expect(canLightNode(node('n1_01'), save)).toBe(true);
    expect(getAvailableNodes(save).map((item) => item.id)).toContain('n1_01');
  });

  it('reports lit nodes', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = owned();
    save.resources = { k: 120, m: 30, i: 0 };
    save.litNodesByEra['1'] = ['n1_01'];
    expect(getNodeStatus(node('n1_01'), save).status).toBe('lit');
    expect(canLightNode(node('n1_01'), save)).toBe(false);
  });

  it('requires both cards for synergy nodes', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = owned();
    save.resources = { k: 5150, m: 1290, i: 0 };
    expect(getNodeStatus(node('n1_09'), save).status).toBe('locked');

    save.cards.hum_language = owned();
    expect(getNodeStatus(node('n1_09'), save).status).toBe('locked');

    save.litNodesByEra['1'] = ['n1_01', 'n1_05'];
    expect(getNodeStatus(node('n1_09'), save).status).toBe('available');
  });

  it('checks the engineering-philosophy synergy pair', () => {
    const save = createNewSave(1_000);
    save.cards.eng_stone = owned();
    save.resources = { k: 8250, m: 2060, i: 0 };
    expect(getNodeStatus(node('n1_10'), save).status).toBe('locked');
    save.cards.phi_animism = owned();
    expect(getNodeStatus(node('n1_10'), save).status).toBe('locked');

    save.litNodesByEra['1'] = ['n1_03', 'n1_07'];
    expect(getNodeStatus(node('n1_10'), save).status).toBe('available');
  });

  it('locks tier-two nodes behind their prerequisite', () => {
    const save = createNewSave(1_000);
    save.cards.sci_moon = owned();
    save.resources = { k: 190, m: 50, i: 0 };
    const check = getNodeStatus(node('n1_02'), save);
    expect(check.status).toBe('locked');
    expect(check.missingNodes).toEqual(['n1_01']);

    save.litNodesByEra['1'] = ['n1_01'];
    expect(getNodeStatus(node('n1_02'), save).status).toBe('available');
  });

  it('does not treat archived era-one nodes as current era-two progress', () => {
    const save = createNewSave(1_000);
    save.eraId = 2;
    save.litNodesByEra = { '1': ['n1_01'], '2': [] };
    expect(getNodeStatus(node('n1_01'), save).status).toBe('locked');
    expect(getAvailableNodes(save)).toEqual([]);
  });
});
