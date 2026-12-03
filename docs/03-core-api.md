# 03 核心 API

本文说明 `src/game` 中的关键类型、Store 动作与领域函数。所有函数签名均对应源码，示例省略了与本文无关的参数。

## 1. 类型与常量（`src/game/types.ts`）

### 1.1 基础枚举

| 类型 | 取值 | 说明 |
| --- | --- | --- |
| `Category` | `science` / `engineering` / `humanities` / `philosophy` | 四大学科门类，对应四座观测台 |
| `Rarity` | `common` / `rare` / `epic` / `legendary` / `foundational` | 常见 / 罕见 / 珍稀 / 传世 / 奠基 |
| `ResourceKey` | `k` / `m` / `i` | 知识 / 材料 / 影响力 |
| `CardType` | `discovery` / `theory` / `artifact` / `figure` / `idea` | 发现 / 理论 / 器物 / 人物 / 思想 |
| `SceneLayer` | `far` / `mid` / `near` / `fore` | 场景道具层级 |
| `ChronicleKind` | `era` / `relic` / `notable` / `commission` / `choice` / `tech` / `cards` / `supply` | 纪事条目类型 |

`CATEGORY_META` 定义每座殿堂的名称、颜色、字形与馆训；`RARITY_META` 定义稀有度名称、颜色、产出基准 `base`、重复转化碎片 `shards`、升级碎片基准 `upgradeShards`、排序 `order` 与展示概率 `pullRate`。

### 1.2 核心实体

```ts
type Card = {
  id: string; name: string; type: CardType; category: Category;
  discipline: string; era: number; rarity: Rarity;
  year: string; region: string;
  quote?: string; desc: string; note?: string;
  output?: Partial<Resources>;      // 固定附加产出
  synergy?: string[];               // 协同卡牌 id（双向声明）
  tags: string[]; art: string;      // art 对应 CardArt 键
  propId?: string; revealLine?: string;
};

type TechNode = {
  id: string; name: string; era: number;
  lane: Category | 'cross';
  crossLanes?: Category[];
  kind: 'base' | 'key' | 'synergy';
  requires: {
    cardIds?: string[]; anyOf?: string[];
    nodes?: string[]; k: number; m: number;
  };
  effect: { resource: ResourceKey; pct: number };
  unlocksProp?: string; desc: string;
};

type SceneProp = {
  id: string; name: string; layer: SceneLayer;
  x: number; y: number; scale: number;
  sourceCards: string[]; upgradeByNode?: string; artId: string;
};
```

### 1.3 存档 `SaveV1`

```ts
type SaveV1 = {
  version: 1;
  savedAt: number; createdAt: number;
  resources: { k: number; m: number; i: number };
  tickets: number; shards: number; scrolls: number;
  cards: Record<string, { count: number; level: number; adopted: boolean }>;
  eraId: number;
  litNodesByEra: Record<string, string[]>;
  claimedObjectives: string[];
  halls: Record<Category, { level: number }>;
  pity: {
    sinceEpic: number; sinceLegendary: number; sinceFoundational: number;
    totalPulls: number; newbieTenUsed: boolean; fireGiftUsed: boolean;
  };
  supplyAt: number;
  relicProgress: Record<string, number>;    // 0–3
  chronicle: ChronicleEntry[];              // 最多 80 条
  commissions: Record<string, string>;      // commissionId -> 领取日期
  notablesMet: string[];
  eraChoices: Record<string, string>;       // choiceId -> optionId
  completedAt: number;
  lastSeenAt: number;
  settings: { reducedMotion: 'auto' | 'on' | 'off' };
};
```

### 1.4 全局常量

| 常量 | 值 | 含义 |
| --- | --- | --- |
| `HALL_SLOTS` | `3` | 观测台初始应用位 |
| `PULL_COST` | `1` | 单抽消耗求知券 |
| `MAX_OFFLINE_SECONDS` | `8 * 60 * 60` | 离线收益上限 |
| `OFFLINE_EFFICIENCY` | `0.5` | 离线产出效率 |
| `SUPPLY_TICKETS` | `30` | 每次补给券数 |
| `SUPPLY_COOLDOWN_MS` | `8h` | 补给冷却 |
| `RELIC_STAGE_MAX` | `3` | 遗物阶段上限 |
| `SCROLL_MERGE_COST` | `3` | 残卷合档消耗 |
| `MAX_CARD_LEVEL` | `5` | 卡牌精研上限 |
| `CARD_LEVEL_MULT` | `[1, 1.25, 1.5, 1.8, 2.2]` | 卡牌等级产出倍率 |
| `HALL_LEVEL_MULT` | `[1, 1.15, 1.3, 1.5, 1.7]` | 观测台等级产出倍率 |
| `ERA_MULTIPLIERS` | `[1, 1.5, 2.2, 3.2, 4.6, 6.5, 9, 12.5, 17, 24, 33]` | 时代产出倍率（当前内容最多用到第 4 项） |

### 1.5 格式化工具

| 函数 | 行为 |
| --- | --- |
| `formatAmount(value)` | ≥1,000,000 显示 `x.xxM`；≥10,000 显示 `xk`；≥100 取整；否则保留 1 位小数 |
| `formatRate(value)` | ≥100 取整，否则保留 1 位小数 |
| `formatDuration(seconds)` | 输出“X 小时 Y 分”/“X 分 Y 秒”/“X 秒” |

## 2. Store（`src/game/store.ts`）

### 2.1 Store 形状

```ts
type GameStore = {
  save: SaveV1;
  hydrated: boolean;
  offlineReport: OfflineReport | null;
  lastPull: PullResult[];
  lastGift: PullResult | null;
  lastTickAt: number;
  lastPersistAt: number;
  // actions...
};
```

`save` 是唯一权威状态；`lastPull`、`lastGift`、`offlineReport` 是驱动一次性 UI 的临时状态。

### 2.2 动作一览

| 动作 | 前置条件 | 行为 | 返回 |
| --- | --- | --- | --- |
| `hydrate()` | 仅执行一次 | 读取存档、离线结算、必要时写回、设置 `hydrated` | `void` |
| `tick()` | `hydrated` | 按时间差累加产出；每 10 秒持久化一次 | `void` |
| `saveNow()` | — | 立即写入 `savedAt / lastSeenAt` 并持久化 | `void` |
| `pull(count, rng?)` | `hydrated` 且券足够 | 调 `drawCards`，写入卡牌/碎片/残卷/保底；十连写纪事 | `PullResult[]` |
| `toggleAdopt(cardId)` | 已拥有该卡 | 翻转采用状态；采用时检查门类槽位 | `boolean` |
| `adoptOptimal()` | `hydrated` | 用 `getOptimalAdoption` 重排全部采用 | `void` |
| `lightNode(nodeId)` | 节点可用 | 扣资源、记录点亮、写纪事；最终时代完成时追加条目 | `boolean` |
| `claimObjective(id)` | 目标完成且未领取 | 发求知券并记录领取 | `boolean` |
| `advanceEra()` | `canAdvanceEra` | `eraId+1`、初始化新时代表、写纪事 | `boolean` |
| `claimSupply(now?)` | 距上次 ≥ 8h | +30 券并更新 `supplyAt`、写纪事 | `number` |
| `investigateRelic(relicId)` | 未完成且时代满足 | 推进一个遗物阶段并发放奖励；完成时写纪事 | `InvestigateOutcome \| null` |
| `claimCommission(id)` | 完成且当日未领 | 发券/碎片、记录当天、写纪事 | `boolean` |
| `resolveChoice(choiceId, optionId)` | 时代满足且未选过 | 发放即时奖励、记录选项、写纪事 | `boolean` |
| `meetNotable(id)` | 未见过且时代满足 | 发放奖励、记录名人、写纪事 | `boolean` |
| `upgradeCard(cardId)` | 已拥有且未满级、碎片足够 | 扣碎片、等级 +1 | `boolean` |
| `upgradeHall(category)` | 未满 5 级、资源足够 | 扣知识/材料、等级 +1、写纪事 | `boolean` |
| `mergeScrolls()` | 残卷 ≥3 且存在未拥有低稀有度卡 | 扣 3 残卷，随机收录一张常见/罕见卡 | `string \| null` |
| `acknowledgeEnding()` | 最终时代完成且未确认 | 写入 `completedAt` | `void` |
| `noteChronicle(kind, title, text)` | `hydrated` | 手动追加纪事 | `void` |
| `reset()` | — | 创建新档、清理存储并重置所有临时状态 | `void` |
| `dismissOffline()` | — | 清空离线报告 | `void` |
| `clearPull()` | — | 清空最近抽卡结果 | `void` |

### 2.3 内部辅助函数

| 函数 | 作用 |
| --- | --- |
| `makeEntry(kind, title, text)` | 生成带时间戳与随机 id 的纪事条目 |
| `pushEntry(save, entry)` | 追加纪事并截断到最近 80 条 |
| `applyOwnedCard(cards, shards, scrolls, cardId, rarity)` | 统一处理抽到卡：新卡 vs 重复卡、碎片、残卷 |

`applyOwnedCard` 的重复转化规则：

- 新卡：`count=1, level=1, adopted=false`，不给碎片、不给残卷；
- 重复：`count+1`，按 `RARITY_META[rarity].shards` 增加碎片，并 `scrolls+1`。

### 2.4 持久化时机

| 场景 | 是否立即写 localStorage |
| --- | --- |
| 抽卡、采用、点亮、领奖、升级、时代推进等主动作 | 是 |
| 每秒 tick | 否，最多每 10 秒写一次 |
| 页面隐藏 / 卸载 | 是（`saveNow`） |
| 启动离线结算 | 若产生报告则写回 |

## 3. 经济（`src/game/economy.ts`）

### 3.1 资源工具

```ts
addResources(a, b): Resources
subtractResources(a, b): Resources
scaleResources(value, factor): Resources
canAfford(have, { k, m }): boolean
getAdoptedCardIds(save): Set<string>
```

### 3.2 加成：`getNodeBonus(save): Resources`

只统计**当前时代**已点亮的科技节点效果，再叠加时代抉择的永久加成：

```text
bonus = { k: 0, m: 0, i: 0 }
for node in TECH_NODES:
  if node.era === save.eraId and node.id in litNodes:
    bonus[node.effect.resource] += node.effect.pct
bonus += getChoiceBonus(save.eraChoices)
```

> 注意：节点加成是**时代内生效**的；进入新时代后，旧时代节点不再提供加成，但旧时代节点仍保留在存档中。

### 3.3 槽位与扩建

```ts
getHallSlots(save, category) = 3 + (halls[category].level - 1)
getHallUpgradeCost(level) = { k: 600 * level², m: 150 * level² }
```

等级 1 → 3 槽；等级 5 → 7 槽。扩建花费随当前等级平方增长。

### 3.4 单卡产出：`getCardProduction(card, owned, save, adoptedIds): Resources`

若卡未拥有或未采用，返回全 0。否则：

```text
hallLevel   = clamp(save.halls[card.category].level, 1, 5)
cardLevel   = clamp(owned.level, 1, 5)
eraMult     = ERA_MULTIPLIERS[card.era - 1]

catalyst = RARITY_META[card.rarity].base
         × CARD_LEVEL_MULT[cardLevel - 1]
         × 2.0
         × eraMult
         × HALL_LEVEL_MULT[hallLevel - 1]

若 card.synergy 中任一卡也处于 adopted 状态，catalyst × 1.5

result[res] = catalyst × CATEGORY_OUTPUT[category][res] + card.output[res]
result[res] *= 1 + bonus[res]      // 节点 + 抉择加成
```

门类基础比例：

| 门类 | k | m | i |
| --- | --- | --- | --- |
| science | 1 | 0 | 0 |
| engineering | 0.5 | 1 | 0 |
| humanities | 0.5 | 0 | 1 |
| philosophy | 0.5 | 0 | 1 |

### 3.5 总产出：`getProduction(save): Production`

```ts
type Production = {
  total: Resources;                  // 卡牌 + 时代基础
  perCard: Record<string, Resources>;
  base: Resources;                   // 时代基础产出（已乘加成）
  adoptedIds: string[];
};
```

流程：

1. 汇总所有已采用卡的 `getCardProduction`；
2. 读取当前时代 `baseProduction`，对每项资源乘以 `1 + bonus`；
3. 合并为 `total`；
4. 返回 `perCard`、`base`、`adoptedIds` 供 UI 分解展示。

### 3.6 观测台产量：`getHallProduction(save, category)`

调用 `getProduction(save)`，累加 `perCard` 中属于该门类的卡牌产出；**不包含时代基础产出**。

### 3.7 文明度：`getCivilizationScore(save)`

```text
adoptedCount = 已采用卡数
litNodes     = 当前时代已点亮节点数
completion   = min(1, litNodes / era.nodeTarget)
score        = adoptedCount + litNodes × 3 + completion × 20
max          = ALL_CARDS.length + era.nodeTarget × 3 + 20
percent      = min(100, score / max × 100)
```

返回 `{ score, max, percent, adoptedCount, litNodes, completion }`。

### 3.8 最优采用：`getOptimalAdoption(save): Set<string>`

这是一个带剪枝的组合优化：

1. 对每个门类，列出已拥有卡牌的所有组合（组合上限为该门类槽位数）；
2. 用 `scoreAdoption` 评分（卡牌产出之和 + 时代基础产出）；
3. 每个门类只保留得分最高的 16 组；
4. 对四个门类的候选做笛卡尔积搜索；
5. 取总分最高者；分数相同则取采用数量更多者。

因为 `combinations` 会生成全部子集，槽位越多、卡池越大，计算越重；代码用“每门类 top 16”控制跨门类搜索规模。

### 3.9 协同对：`getSynergyPairs()`

遍历 `ALL_CARDS` 的 `synergy`，用 `card.id < partnerId` 去重，返回所有 `{ a, b }` 对。

## 4. 抽卡（`src/game/gacha.ts`）

### 4.1 常量

| 常量 | 值 | 含义 |
| --- | --- | --- |
| `EPIC_PITY` | 10 | 距上次珍稀及以上 10 抽时进入珍稀保底 |
| `LEGENDARY_SOFT_START` | 30 | 传世软保底起点 |
| `LEGENDARY_HARD_PITY` | 40 | 传世硬保底 |
| `FOUNDATIONAL_SOFT_START` | 90 | 奠基软保底起点 |
| `FOUNDATIONAL_HARD_PITY` | 120 | 奠基硬保底 |

基础权重与 `RARITY_META` 一致：常见 0.55、罕见 0.30、珍稀 0.11、传世 0.035、奠基 0.005。

### 4.2 稀有度判定：`rollRarity(pity, rng): Rarity`

按优先级：

1. `sinceFoundational + 1 >= 120` → 必出奠基；
2. `sinceLegendary + 1 >= 40` → 必出传世；
3. `sinceEpic + 1 >= 10` → 在珍稀/传世/奠基中按权重抽取；
4. 否则基础权重 + 软保底加成：
   - 传世加成 `clamp((sinceLegendary - 28) × 0.02, 0, 0.6)`；
   - 奠基加成 `clamp((sinceFoundational - 88) × 0.002, 0, 0.1)`。

### 4.3 发牌：`drawCards(input): DrawOutcome`

```ts
type DrawInput = {
  pity: PityState;
  pool: Card[];
  owned: Record<string, OwnedCard>;
  count: 1 | 10;
  rng: Rng;
  isNewbieTen?: boolean;
};

type DrawOutcome = {
  results: RawDraw[];
  pity: PityState;
  giftCardId?: string;
};
```

流程：

1. 逐抽调用 `rollRarity` 与 `pickCard`；
2. 每次抽后 `bumpPity` 更新三个保底计数与总抽数；
3. 新手首次十连：若没有传世及以上，把最后一张替换为传世；
4. 新手福利：若未拥有且未抽到 `sci_fire`，且 `fireGiftUsed=false`，返回 `giftCardId='sci_fire'`。

`pickCard` 优先在同稀有度中随机；若池中没有该稀有度，则选择稀有度顺序最接近的卡。

### 4.4 保底查询

```ts
pullsUntilEpic(pity)          = max(0, 10 - sinceEpic)
pullsUntilLegendary(pity)     = max(0, 40 - sinceLegendary)
pullsUntilFoundational(pity)  = max(0, 120 - sinceFoundational)
```

## 5. 存档（`src/game/save.ts`）

### 5.1 存储键

| 键 | 用途 |
| --- | --- |
| `wanshu:save:v1` | 主存档 |
| `wanshu:save:backup` | JSON 解析失败时的原始脏数据备份 |

### 5.2 核心函数

| 函数 | 说明 |
| --- | --- |
| `createNewSave(now?)` | 新档：30 券、时代 1、四院 1 级、空卡池、空纪事 |
| `sanitizeSave(raw, now?)` | 对每个字段做类型、范围、引用校验 |
| `migrateSave(raw, now?)` | 按 `version` 迁移；`0/undefined/未知` 均清洗为 v1 |
| `serializeSave(save)` | `JSON.stringify` |
| `deserializeSave(raw, now?)` | 解析失败或空值返回新档 |
| `loadSave(storage?)` | 从 localStorage 读取；解析失败时备份原始字符串 |
| `saveToStorage(save, storage?)` | 写入成功返回 `true` |
| `clearSave(storage?)` | 删除主存档键 |
| `settleOffline(save, now, production)` | 按离线时长补资源并返回报告 |
| `getHallSlotCount(save, category)` | 与 `getHallSlots` 等价的槽位查询 |

### 5.3 清洗规则摘要

| 字段 | 规则 |
| --- | --- |
| `resources.*` | 有限数字，负数归零 |
| `tickets / shards / scrolls` | 整数，非负 |
| `cards` | 只保留 `CARD_MAP` 中存在的 id；`count>0`；`level` 1–5 |
| `eraId` | 必须存在于 `ERAS`，否则回退 1 |
| `litNodesByEra` | 只保留该时代真实存在的节点 id，去重；兼容旧字段 `litNodes` |
| `halls.*.level` | 1–5 整数 |
| `pity.*` | 非负整数；布尔字段转 Boolean |
| `relicProgress` | 阶段 0–3，只保留正数阶段 |
| `chronicle` | 只保留含 `id/title` 的对象，最多 80 条 |
| `commissions / eraChoices` | 只保留字符串值 |
| `settings.reducedMotion` | 仅接受 `on/off`，其余为 `auto` |

### 5.4 离线结算

```text
elapsedMs = now - save.lastSeenAt
若 elapsedMs <= 0：只更新 lastSeenAt，report=null
capped   = elapsedMs > 8h
seconds  = min(elapsedMs / 1000, 8h)
gained   = production.total × seconds × 0.5
resources += gained
report   = seconds >= 60 ? { seconds, resources: gained, capped } : null
```

## 6. 进度（`src/game/progression.ts`）

### 6.1 目标

`OBJECTIVES` 共 16 条，每个时代 4 条。每条包含：

```ts
type Objective = {
  id: string; era: number; title: string; desc: string;
  reward: number;                 // 求知券
  target: 'gacha' | 'civilization' | 'tech' | 'chronicle';
  isComplete: (save: SaveV1) => boolean;
};
```

目标类型：

| 目标 | 判定依据 |
| --- | --- |
| 抽卡 | `pity.totalPulls`、已拥有某时代卡数 |
| 文明 | 已采用卡数、某时代已采用卡数 |
| 科技 | 某时代已点亮节点数 ≥ 1 / 6 |
| 纪事 | 已调查遗物数 |

### 6.2 时代推进

```ts
canAdvanceEra(save) =
  era.nodeTarget > 0 &&
  getNextEra(era.id) !== null &&
  getLitNodes(save, era.id).length >= era.nodeTarget

isFinalEraComplete(save) =
  getNextEra(era.id) === null &&
  era.nodeTarget > 0 &&
  getLitNodes(save, era.id).length >= era.nodeTarget
```

## 7. 科技树（`src/game/techTree.ts`）

### 7.1 状态

```ts
type NodeStatus =
  | 'lit'           // 已点亮
  | 'available'     // 可点亮
  | 'locked'        // 前置节点未点亮 / 非当前时代
  | 'missing-cards' // 缺指定档案
  | 'insufficient'; // 资源不足
```

### 7.2 状态优先级：`getNodeStatus(node, save)`

```text
1. node.era !== save.eraId            -> locked
2. 节点已在 litNodes                  -> lit
3. 前置节点未全部点亮                  -> locked
4. 必需档案缺失，或 anyOf 一个都没有    -> missing-cards
5. k / m 任一不足                     -> insufficient
6. 否则                               -> available
```

返回还包含 `hasCards`、`hasNodes`、`hasResources`、`missingCards`、`missingNodes`，供 UI 展示缺项。

### 7.3 查询函数

```ts
getLitNodes(save, eraId = save.eraId): string[]
getEraNodes(eraId): TechNode[]
canLightNode(node, save): boolean          // status === 'available'
getAvailableNodes(save): TechNode[]
getNodeById(id): TechNode | undefined
```

## 8. 随机数（`src/game/rng.ts`）

```ts
type Rng = () => number;             // [0, 1)

mulberry32(seed: number): Rng        // 可播种、可复现
createSeed(): number                 // 优先 crypto.getRandomValues
```

抽卡测试使用固定种子，保证结果可复现。

## 9. 内容查询 API（摘要）

| 模块 | 常用函数 |
| --- | --- |
| 卡牌 | `getCard(id)`、`getCardsByCategory(category)`、`getEraCards(eraId)`、`CARD_MAP` |
| 时代 | `getEraById(id)`、`getNextEra(id)` |
| 节点 | `getEraNodes(eraId)`、`getNodeById(id)` |
| 遗物 | `getRelic(id)`、`getEraRelics(eraId)`、`getRelicStage(save, id)` |
| 抉择 | `getEraChoices(eraId)`、`getPendingChoice(eraId, choices)`、`getChoiceBonus(choices)` |
| 委托 | `COMMISSION_MAP`、`isCommissionClaimed(save, id, now)`、`todayKey(now)` |
| 名人 | `getNotable(id)`、`getEraNotables(eraId)` |
| 场景 | `getVisibleSceneProps(adoptedIds)`、`getPropById(id)`、`SCENE_PROP_MAP` |
