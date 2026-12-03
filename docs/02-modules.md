# 02 模块职责

## 1. 目录总览

```text
.
├── index.html                 # HTML 外壳，挂载 #root
├── package.json               # 依赖与脚本
├── vite.config.ts             # Vite + Vitest 配置
├── tsconfig.json              # TypeScript 严格模式配置
├── public/
│   └── portraits/             # 12 张历史人物画像
└── src/
    ├── main.tsx               # React 入口
    ├── App.tsx                # 应用壳与路由分发
    ├── audio/
    │   └── eraFanfare.ts      # 时代更迭铜钟/鼓点
    ├── game/                  # 领域层：状态与规则
    │   ├── types.ts
    │   ├── store.ts
    │   ├── economy.ts
    │   ├── gacha.ts
    │   ├── save.ts
    │   ├── progression.ts
    │   ├── techTree.ts
    │   ├── rng.ts
    │   └── *.test.ts
    ├── content/               # 静态内容与内容校验
    │   ├── cards/             # 四卷卡牌
    │   ├── choices.ts
    │   ├── commissions.ts
    │   ├── eras.ts
    │   ├── nodes.ts
    │   ├── notables.ts
    │   ├── portraits.ts
    │   ├── relics.ts
    │   ├── sceneProps.ts
    │   └── validate.ts
    ├── components/            # UI 组件
    │   ├── Card/
    │   ├── Choice/
    │   ├── Gacha/
    │   ├── HUD/
    │   ├── Hall/
    │   ├── Scene/
    │   ├── TechTree/
    │   ├── common/
    │   └── EraCompletionModal.tsx
    ├── pages/                 # 五个路由页面
    ├── hooks/                 # 游戏循环 / 路由 / 产出
    ├── lib/
    │   └── sfx.ts             # Web Audio 音效与震动
    └── styles/                # 设计令牌与样式
```

## 2. `src/game`：领域层

领域层实现全部规则，不依赖 React。大多数函数是纯函数，输入 `SaveV1` 与内容数据，输出新值。

| 文件 | 职责 | 关键导出 |
| --- | --- | --- |
| [`types.ts`](../src/game/types.ts) | 全项目类型与数值常量中心 | `Card`、`TechNode`、`Era`、`SaveV1`、`RARITY_META`、`CATEGORY_META`、`ERA_MULTIPLIERS`、`formatAmount` |
| [`store.ts`](../src/game/store.ts) | Zustand 全局 Store，所有游戏动作 | `useGameStore`、`GameStore`、`InvestigateOutcome` |
| [`economy.ts`](../src/game/economy.ts) | 产出、采用、观测台、文明度、最优配置 | `getProduction`、`getCardProduction`、`getHallSlots`、`getOptimalAdoption`、`getCivilizationScore` |
| [`gacha.ts`](../src/game/gacha.ts) | 稀有度权重、保底、发牌、新手福利 | `drawCards`、`rollRarity`、`pickCard`、`pullsUntilLegendary` |
| [`save.ts`](../src/game/save.ts) | 存档创建、清洗、迁移、读写、离线结算 | `createNewSave`、`sanitizeSave`、`migrateSave`、`loadSave`、`settleOffline` |
| [`progression.ts`](../src/game/progression.ts) | 时代目标、时代推进条件、终章判定 | `OBJECTIVES`、`getObjectives`、`canAdvanceEra`、`isFinalEraComplete` |
| [`techTree.ts`](../src/game/techTree.ts) | 节点状态机、可否点亮、按时代查询 | `getNodeStatus`、`canLightNode`、`getAvailableNodes`、`getLitNodes` |
| [`rng.ts`](../src/game/rng.ts) | 可播种伪随机数，便于复现抽卡 | `mulberry32`、`createSeed`、`Rng` |

### 领域层边界

- 可以读取 `content/*` 的静态数据；
- 不可以读取 React state、DOM、路由；
- 只有 `save.ts` 直接触碰 `localStorage`；
- `store.ts` 是唯一把规则、内容、持久化编排在一起的地方。

## 3. `src/content`：内容层

内容层是**纯数据 + 少量派生查询**，不包含游戏状态。

| 文件 | 职责 | 关键导出 |
| --- | --- | --- |
| [`cards/index.ts`](../src/content/cards/index.ts) | 汇总四卷卡牌并建立索引 | `ALL_CARDS`、`CARD_MAP`、`CARDS_BY_RARITY`、`getCard`、`getEraCards` |
| [`cards/era1.ts`](../src/content/cards/era1.ts) | 蒙昧时代 16 张卡 | `era1Cards` |
| [`cards/era2.ts`](../src/content/cards/era2.ts) | 青铜时代 12 张卡 | `era2Cards` |
| [`cards/era3.ts`](../src/content/cards/era3.ts) | 铁器时代 12 张卡 | `era3Cards` |
| [`cards/era4.ts`](../src/content/cards/era4.ts) | 帝国时代 12 张卡 | `era4Cards` |
| [`eras.ts`](../src/content/eras.ts) | 四个时代的元数据与基础产出 | `ERAS`、`getEraById`、`getNextEra` |
| [`nodes.ts`](../src/content/nodes.ts) | 28 个科技节点及前置关系 | `TECH_NODES`、`M2_NODE_IDS` |
| [`relics.ts`](../src/content/relics.ts) | 12 处遗物，每处 3 阶段 | `RELICS`、`RELIC_MAP`、`getEraRelics` |
| [`choices.ts`](../src/content/choices.ts) | 四个时代的抉择与永久加成 | `ERA_CHOICES`、`ERA_CHOICE_MAP`、`getChoiceBonus` |
| [`commissions.ts`](../src/content/commissions.ts) | 四院每日委托 | `COMMISSIONS`、`COMMISSION_MAP`、`isCommissionClaimed` |
| [`notables.ts`](../src/content/notables.ts) | 每位时代一位来访名人 | `NOTABLES`、`getEraNotables`、`getNotable` |
| [`portraits.ts`](../src/content/portraits.ts) | 抽卡页轮播画像与出处 | `PORTRAITS` |
| [`sceneProps.ts`](../src/content/sceneProps.ts) | 39 个场景道具与可见性 | `SCENE_PROPS`、`SCENE_PROP_MAP`、`getVisibleSceneProps` |
| [`validate.ts`](../src/content/validate.ts) | 内容完整性静态校验 | `validateContent` |

## 4. `src/components`：组件层

### 4.1 HUD

| 组件 | 职责 |
| --- | --- |
| [`ResourceBar`](../src/components/HUD/ResourceBar.tsx) | 顶部资源条：知识/材料/影响力/求知券，可展开每秒产出明细与节点加成 |
| [`BottomNav`](../src/components/HUD/BottomNav.tsx) | 五个主路由的底部导航，内联 SVG 图标 |
| [`OfflineModal`](../src/components/HUD/OfflineModal.tsx) | 展示离线结算时长、资源收益与 8 小时上限提示 |

### 4.2 卡牌

| 组件 | 职责 |
| --- | --- |
| [`CardFrame`](../src/components/Card/CardFrame.tsx) | 卡牌外框，支持 mini、已采用、未拥有、稀有度配色 |
| [`CardDetailModal`](../src/components/Card/CardDetailModal.tsx) | 档案详情：采用/撤下、碎片精研、协同、产出信息 |
| [`CardArt`](../src/components/Card/CardArt.tsx) | 根据 `card.art` 渲染 100×100 的 SVG 线稿；图形键不存在时回退火焰图 |

### 4.3 场景

| 组件 | 职责 |
| --- | --- |
| [`SceneCarousel`](../src/components/Scene/SceneCarousel.tsx) | 首页三幕横向滑动场景，含章节文案、遗物调查、时代推进入口 |
| [`ChapterBackdrop`](../src/components/Scene/ChapterBackdrop.tsx) | 每个时代每一幕的独立 SVG 远景 |
| [`EraCinematic`](../src/components/Scene/EraCinematic.tsx) | 时代更迭过场，3.6 秒后回调 |
| [`SceneViewport`](../src/components/Scene/SceneViewport.tsx) | 旧版综合场景视窗（当前未被路由引用） |
| [`SceneLayers`](../src/components/Scene/SceneLayers.tsx) | 旧版场景天空/地面/山体图层 |
| [`props.tsx`](../src/components/Scene/props.tsx) | 场景道具 SVG 图形注册表 `SCENE_ART` |

### 4.4 观测台 / 科技树 / 抽卡

| 组件 | 职责 |
| --- | --- |
| [`HallInstrument`](../src/components/Hall/HallInstrument.tsx) | 四院纹章 SVG |
| [`HallDrawer`](../src/components/Hall/HallDrawer.tsx) | 单座观测台抽屉：槽位、撤下/采用、扩建、产量 |
| [`TechTreeCanvas`](../src/components/TechTree/TechTreeCanvas.tsx) | SVG 科技树画布：四学科泳道、三档层级、连线与状态色 |
| [`NodeDrawer`](../src/components/TechTree/NodeDrawer.tsx) | 节点详情：前置、档案、资源、效果，点亮按钮 |
| [`RevealOverlay`](../src/components/Gacha/RevealOverlay.tsx) | 抽卡开封演出：封存→开裂→传世仪式→显影→汇总 |

### 4.5 通用与结局

| 组件 | 职责 |
| --- | --- |
| [`Modal`](../src/components/common/Modal.tsx) | Portal 模态框，支持 Esc 关闭、锁定背景滚动、宽版 |
| [`EraChoiceModal`](../src/components/Choice/EraChoiceModal.tsx) | 时代抉择选项与收益预览 |
| [`EraCompletionModal`](../src/components/EraCompletionModal.tsx) | 终章统计：馆藏、点亮、采用、遗物、抉择、纪事 |

## 5. `src/pages`：页面层

| 页面 | 路由 | 职责 |
| --- | --- | --- |
| [`Home`](../src/pages/Home.tsx) | `#/home` | 三幕场景轮播、文明事务抽屉、时代目标、补给、抉择、名人、遗物、卡库、重置、时代推进与终章 |
| [`Gacha`](../src/pages/Gacha.tsx) | `#/gacha` | 单抽/十连、保底进度、概率说明、画像轮播、音效开关、补给、最近收录、开封演出 |
| [`Civilization`](../src/pages/Civilization.tsx) | `#/civilization` | 四院观测台总览、一键最优、四院委托 |
| [`TechTree`](../src/pages/TechTree.tsx) | `#/tech` | 当前时代科技树、状态图例、加成汇总、节点详情 |
| [`Chronicle`](../src/pages/Chronicle.tsx) | `#/chronicle` | 文明纪事时间线、残卷合档、遗物调查进度 |

## 6. `src/hooks`：运行时钩子

| Hook | 职责 |
| --- | --- |
| [`useGameLoop`](../src/hooks/useGameLoop.ts) | 1 秒 tick、页面隐藏/卸载时存档 |
| [`useHashRoute`](../src/hooks/useHashRoute.ts) | hash 路由读取、监听、跳转 |
| [`useProduction`](../src/hooks/useProduction.ts) | `useMemo` 包装 `getProduction(save)` |

## 7. `src/lib` 与 `src/audio`：媒体能力

| 文件 | 职责 |
| --- | --- |
| [`lib/sfx.ts`](../src/lib/sfx.ts) | 用 Web Audio 合成封印开裂、翻纸、盖章、仪式音；封装震动与静音开关 |
| [`audio/eraFanfare.ts`](../src/audio/eraFanfare.ts) | 时代更迭的铜钟、鼓点与气流噪声合成 |

音效静音状态保存在 `localStorage` 的 `wanshu:sfx:v1`。

## 8. `src/styles`：样式层

| 文件 | 职责 |
| --- | --- |
| [`tokens.css`](../src/styles/tokens.css) | 颜色、字体、尺寸、阴影、缓动等 CSS 变量 |
| [`global.css`](../src/styles/global.css) | 全局重置、HUD、页面骨架、首页、抽卡、文明、科技树、纪事等主布局 |
| [`ui.css`](../src/styles/ui.css) | 组件级补充、动画细节、响应式规则、时代过场、终章 |

## 9. 测试模块

| 测试文件 | 覆盖重点 |
| --- | --- |
| [`game/store.test.ts`](../src/game/store.test.ts) | 槽位限制、最优采用、抽卡、升级、时代推进、重置等 Store 行为 |
| [`game/economy.test.ts`](../src/game/economy.test.ts) | 产出公式、基础产出、槽位、文明度、最优配置 |
| [`game/gacha.test.ts`](../src/game/gacha.test.ts) | 保底间隔、权重、十连、新手福利、重复转化 |
| [`game/save.test.ts`](../src/game/save.test.ts) | 创建、清洗、迁移、序列化、读写、离线结算 |
| [`game/techTree.test.ts`](../src/game/techTree.test.ts) | 节点状态优先级、可点亮判定、依赖链 |
| [`game/content.test.ts`](../src/game/content.test.ts) | 内容数量、ID 唯一、协同双向、节点无环、引用完整 |

## 10. 模块调用关系速查

```text
pages
 ├─ components
 ├─ hooks (useHashRoute / useProduction)
 ├─ game/store
 └─ content (查询展示数据)

game/store
 ├─ game/economy
 ├─ game/gacha
 ├─ game/techTree
 ├─ game/progression
 ├─ game/save
 └─ content/*

game/economy  → content/cards, eras, choices, nodes + game/techTree
game/save     → content/cards, eras, nodes + game/economy
game/progression → content/eras, cards, relics + game/economy, techTree
content/validate → content/cards, nodes, sceneProps
```

更完整的依赖图见 [依赖关系](./07-dependencies.md)。
