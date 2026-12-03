# 09 开发扩展指南

本文给出扩展内容与功能的操作步骤。修改前建议先阅读 [内容体系](./04-content-system.md) 与 [数据持久化与数值](./06-persistence-and-balance.md)。

## 1. 通用修改流程

```bash
# 1. 修改内容/逻辑
# 2. 类型检查
npx tsc --noEmit
# 3. 单元测试（含内容完整性校验）
npm test
# 4. 生产构建
npm run build
```

原则：

- 数值常量优先放在 [`src/game/types.ts`](../src/game/types.ts)，不要在组件里写魔法数；
- 新增游戏状态必须走 Store 动作，并持久化；
- 新增内容必须保持 `validateContent()` 返回空数组；
- 新增 UI 必须订阅 `save`，不要复制游戏状态。

## 2. 新增一张卡牌

### 2.1 选择分卷

| 时代 | 文件 |
| --- | --- |
| 1 | [`src/content/cards/era1.ts`](../src/content/cards/era1.ts) |
| 2 | [`src/content/cards/era2.ts`](../src/content/cards/era2.ts) |
| 3 | [`src/content/cards/era3.ts`](../src/content/cards/era3.ts) |
| 4 | [`src/content/cards/era4.ts`](../src/content/cards/era4.ts) |

### 2.2 填写字段

```ts
{
  id: 'sci_example',              // 全局唯一
  name: '示例发现',
  type: 'discovery',
  category: 'science',
  discipline: '物理',
  era: 1,
  rarity: 'rare',
  year: '约前 1000 年',
  region: '某地',
  quote: '……',
  desc: '……',
  note: '……',                    // 可选史学注释
  output: { k: 1 },               // 可选固定附加产出
  synergy: ['hum_example'],       // 必须双向声明
  tags: ['示例'],
  art: 'flame',                   // 必须是 CardArt 中已有的键
  propId: 'fire',                 // 可选，必须是 SceneProp id
  revealLine: '……',
}
```

### 2.3 检查清单

- [ ] `id` 全局唯一；
- [ ] 该时代该门类卡牌数量符合配额（时代一 4 张/门类，其余 3 张/门类）；
- [ ] `synergy` 对端也声明了本卡；
- [ ] `art` 在 [`CardArt.tsx`](../src/components/Card/CardArt.tsx) 的 `ART` 表中存在，否则会回退火焰图；
- [ ] `propId` 在 [`sceneProps.ts`](../src/content/sceneProps.ts) 中存在；
- [ ] 需要被科技节点引用时，节点 `cardIds` / `anyOf` 写对；
- [ ] `npm test` 通过；
- [ ] 若新增卡牌导致总数变化，更新 [`content.test.ts`](../src/game/content.test.ts) 的数量断言。

卡牌会被 `ALL_CARDS` 自动纳入抽卡池，无需额外注册。

## 3. 新增一个科技节点

文件：[`src/content/nodes.ts`](../src/content/nodes.ts)

```ts
{
  id: 'n2_07',
  name: '新节点',
  era: 2,
  lane: 'cross',                 // 或具体门类
  crossLanes: ['science', 'engineering'],
  kind: 'synergy',
  requires: {
    cardIds: ['sci_example'],
    anyOf: ['eng_a', 'eng_b'],
    nodes: ['n2_01'],
    k: 1000,
    m: 300,
  },
  effect: { resource: 'k', pct: 0.08 },
  unlocksProp: 'fire',           // 可选
  desc: '……',
}
```

### 检查清单

- [ ] `id` 唯一，命名遵循 `n{era}_{序号}` 约定；
- [ ] `era` 与所在时代一致；
- [ ] `cardIds` / `anyOf` / `nodes` 均引用真实 id；
- [ ] 不形成循环前置；
- [ ] `unlocksProp` 指向真实场景道具；
- [ ] 时代一节点若不写坐标，`TechTreeCanvas` 会按 `lane` 与是否有前置节点自动定位；
- [ ] 时代二至四新增节点需在 `TechTreeCanvas` 的 `ERA2_POS / ERA3_POS / ERA4_POS` 中补充 `{ x, y }`，否则会落在默认泳道位置并可能重叠；
- [ ] 节点数量变化时更新 `content.test.ts` 的 `28` 与分时代数量断言。

节点点亮后效果立即进入 `getNodeBonus`，无需额外连接。

## 4. 新增一处遗物

文件：[`src/content/relics.ts`](../src/content/relics.ts)

```ts
{
  id: 'relic_example',
  era: 1,
  name: '示例遗物',
  summary: '……',
  propId: 'fire',
  stages: [
    { title: '第一阶段', text: '……', reward: { shards: 20, tickets: 2 } },
    { title: '第二阶段', text: '……', reward: { shards: 35, resources: { k: 40 } } },
    { title: '第三阶段', text: '……', reward: { tickets: 5, shards: 60 } },
  ],
}
```

### 检查清单

- [ ] 固定 3 个阶段；
- [ ] `propId` 为真实场景道具；
- [ ] 若要在首页章节中出现，需要在 [`SceneCarousel.tsx`](../src/components/Scene/SceneCarousel.tsx) 的 `CHAPTERS` 中新增章节并填写 `relicId`；
- [ ] 时代目标中的“调查 N 处遗物”会自动统计 `relicProgress`，无需改逻辑；
- [ ] 纪事页的遗物概览由 `getEraRelics` 自动展示。

## 5. 新增一组时代抉择

文件：[`src/content/choices.ts`](../src/content/choices.ts)

```ts
{
  id: 'choice_example',
  era: 2,
  title: '……',
  prompt: '……',
  options: [
    {
      id: 'a',
      title: '……',
      desc: '……',
      result: '……',
      effect: {
        tickets: 8,
        shards: 80,
        resources: { k: 100 },
        bonus: { resource: 'k', pct: 0.05 },
      },
    },
  ],
}
```

- 首页在存在未选抉择时会自动打开 `EraChoiceModal`；
- `getChoiceBonus` 自动累加永久加成；
- 抉择写入 `eraChoices`，不可重复选择；
- 若一个时代有多组抉择，`getPendingChoice` 会依次返回第一个未选项。

## 6. 新增每日委托

文件：[`src/content/commissions.ts`](../src/content/commissions.ts)

```ts
{
  id: 'com_example',
  category: 'science',
  title: '格致院 · 新委托',
  desc: '……',
  reward: { tickets: 6, shards: 60 },
  isComplete: (save) => /* 基于 save 的纯判断 */,
}
```

- 委托完成条件必须是纯函数；
- 领取记录按 `todayKey(now)` 存入 `commissions[id]`；
- 文明页会自动展示全部委托。

## 7. 新增场景道具

文件：[`src/content/sceneProps.ts`](../src/content/sceneProps.ts)

```ts
{
  id: 'exampleProp',
  name: '示例道具',
  layer: 'mid',
  x: 800,
  y: 500,
  scale: 1,
  sourceCards: ['sci_example'],
  upgradeByNode: 'n1_01',      // 可选
  artId: 'fire',               // 必须是 SCENE_ART 中的键
}
```

### 检查清单

- [ ] `sourceCards` 非空且引用真实卡牌；
- [ ] `upgradeByNode` 若存在，必须是真实节点；
- [ ] `artId` 必须在 [`props.tsx`](../src/components/Scene/props.tsx) 的 `SCENE_ART` 中存在（`validateContent` 不检查这一项，需人工确认）；
- [ ] 坐标基于 1600×900 画布；
- [ ] 若新增道具数量变化，更新 `content.test.ts` 中的 `39`。

当前实际首页使用 `SceneCarousel` + `ChapterBackdrop`；`SCENE_PROPS` / `SCENE_ART` 主要服务于旧版 `SceneViewport`。若要让道具出现在当前首页，需要在章节中通过 `onSelectProp` 或新的渲染逻辑接入。

## 8. 新增名人

文件：[`src/content/notables.ts`](../src/content/notables.ts)

添加后：

- 首页「名人来访」自动展示当前时代首位未会见名人；
- `meetNotable` 发放奖励并记录 `notablesMet`；
- 无需改 UI。

## 9. 新增画像

1. 将压缩后的图片放入 `public/portraits/`；
2. 在 [`src/content/portraits.ts`](../src/content/portraits.ts) 添加条目；
3. 抽卡页会自动轮播并出现在出处弹窗。

注意图片体积，避免首屏加载过慢；当前代码会在抽卡页预加载全部画像。

## 10. 新增页面/路由

需要同步修改：

1. [`src/hooks/useHashRoute.ts`](../src/hooks/useHashRoute.ts)：`Route` 联合类型与 `ROUTES` 数组；
2. [`src/App.tsx`](../src/App.tsx)：导入页面并添加渲染分支；
3. [`src/components/HUD/BottomNav.tsx`](../src/components/HUD/BottomNav.tsx)：`ITEMS` 与对应 SVG 图标；
4. 新页面文件放在 `src/pages/`；
5. 如有新样式，优先复用 `tokens` 与现有布局类，必要时添加到 `ui.css`。

## 11. 新增存档字段

需要同步修改：

1. [`src/game/types.ts`](../src/game/types.ts)：`SaveV1` 增加字段；
2. [`src/game/save.ts`](../src/game/save.ts)：
   - `createNewSave` 给默认值；
   - `sanitizeSave` 增加清洗逻辑；
   - 如需版本迁移，扩展 `migrateSave`；
3. 使用该字段的 Store 动作与 UI；
4. 更新 [`src/game/save.test.ts`](../src/game/save.test.ts)；
5. 若是破坏性变更，考虑提升 `version` 并在 `migrateSave` 中兼容旧档。

**不要**只在组件里读取未清洗的新字段，否则旧档会出现 `undefined`。

## 12. 新增 Store 动作

参考现有动作的固定模式：

```ts
actionName: (args) => {
  const state = get();
  if (!state.hydrated) return false;        // 或相应前置校验
  // 1. 查找内容、校验条件
  // 2. 计算新值
  const now = Date.now();
  let save: SaveV1 = {
    ...state.save,
    // 修改字段
    savedAt: now,
    lastSeenAt: now,
  };
  // 3. 可选：pushEntry 写纪事
  // 4. 持久化并更新内存
  saveToStorage(save);
  set({ save, lastPersistAt: now });
  return true;
},
```

要求：

- 所有失败路径返回明确的 `false` / `null` / `0`；
- 成功路径必须写 localStorage；
- 不要原地修改 `state.save`；
- 需要触发产出变化的字段（采用、节点、观测台等级、抉择）保证 `getProduction` 能读到。

## 13. 新增时代（较大改动）

新增第 5 个时代需要同步多处：

| 位置 | 需要做什么 |
| --- | --- |
| `src/content/eras.ts` | 新增 `ERA5` 并加入 `ERAS` |
| `src/content/cards/` | 新增分卷文件，确保每门类数量符合约定 |
| `src/content/nodes.ts` | 新增该时代节点 |
| `src/content/relics.ts` | 新增 3 处遗物 |
| `src/content/choices.ts` | 新增抉择 |
| `src/content/notables.ts` | 新增名人 |
| `src/game/progression.ts` | 新增 4 条目标 |
| `src/game/types.ts` | 确认 `ERA_MULTIPLIERS` 有对应索引 |
| `src/components/Scene/SceneCarousel.tsx` | 新增 `CHAPTERS[5]` 三幕 |
| `src/components/TechTree/TechTreeCanvas.tsx` | 新增 `ERA5_POS` 坐标 |
| `src/content/validate.ts` | 扩展时代数量与每门类数量校验 |
| `src/game/content.test.ts` | 更新卡牌/节点/场景道具数量断言 |
| `src/game/save.ts` | `sanitizeSave` 的 `eraId` 上界会随 `ERAS` 自动放宽，无需硬编码 |

此外，`canAdvanceEra` 通过 `getNextEra` 自动识别新末代；终章会自动移到第 5 时代。

## 14. 修改数值

| 目标 | 位置 |
| --- | --- |
| 卡牌/观测台等级倍率 | `types.ts` 的 `CARD_LEVEL_MULT` / `HALL_LEVEL_MULT` |
| 时代倍率 | `types.ts` 的 `ERA_MULTIPLIERS` |
| 稀有度基础产出、碎片、升级成本 | `types.ts` 的 `RARITY_META` |
| 抽卡概率与保底 | `gacha.ts` 的常量与 `BASE_WEIGHTS` |
| 离线效率与上限 | `types.ts` 的 `OFFLINE_EFFICIENCY` / `MAX_OFFLINE_SECONDS` |
| 补给数量与冷却 | `types.ts` 的 `SUPPLY_TICKETS` / `SUPPLY_COOLDOWN_MS` |
| 观测台槽位与扩建成本 | `economy.ts` 的 `HALL_SLOTS` / `getHallUpgradeCost` |
| 文明度权重 | `economy.ts` 的 `getCivilizationScore` |

修改后运行 `npm test`，部分断言会直接校验数值（例如 `sci_fire` 的 50 知识/秒）。

## 15. 提交前检查清单

- [ ] `npx tsc --noEmit` 通过；
- [ ] `npm test` 全部通过；
- [ ] `npm run build` 成功；
- [ ] 新增内容引用完整、协同双向、节点无环；
- [ ] 新卡有可用 `art`，新道具有可用 `artId`；
- [ ] 新节点有合理坐标；
- [ ] 新页面已加入路由与导航；
- [ ] 新存档字段已清洗并兼容旧档；
- [ ] 手工验证抽卡、采用、点亮、刷新存档、离线结算等核心流程。
