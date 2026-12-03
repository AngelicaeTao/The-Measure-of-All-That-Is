# 04 内容体系

内容层位于 `src/content`，负责提供游戏世界中的全部静态数据。它只依赖 `src/game/types.ts` 的类型，**不依赖 React、Store 或浏览器 API**。

## 1. 内容实体关系

```mermaid
erDiagram
  ERA ||--o{ CARD : contains
  ERA ||--o{ TECH_NODE : contains
  ERA ||--o{ RELIC : contains
  ERA ||--o{ ERA_CHOICE : contains
  ERA ||--o{ NOTABLE : contains
  CARD }o--o{ CARD : synergy
  CARD ||--o{ TECH_NODE : required_by
  CARD ||--o{ SCENE_PROP : unlocks
  TECH_NODE ||--o{ SCENE_PROP : upgrades
  TECH_NODE ||--o{ TECH_NODE : requires
  SCENE_PROP }o--o{ CARD : source
```

## 2. 卡牌（`src/content/cards`）

### 2.1 结构

卡牌由 `Card` 类型描述，关键字段：

| 字段 | 说明 |
| --- | --- |
| `id` | 全局唯一 id，节点、场景道具会引用 |
| `name / desc / quote / note` | 名称、正文、引文、史学注释 |
| `type` | 发现 / 理论 / 器物 / 人物 / 思想 |
| `category` | 理科 / 工科 / 文科 / 哲学 |
| `discipline` | 学科细分，如物理、数学、天文 |
| `era` | 所属时代 1–4 |
| `rarity` | 常见 / 罕见 / 珍稀 / 传世 / 奠基 |
| `year / region` | 年代与地域 |
| `output` | 固定附加资源产出 |
| `synergy` | 协同卡 id，必须双向声明 |
| `tags` | 检索/展示标签 |
| `art` | `CardArt` 的图形键 |
| `propId` | 关联的场景道具 id |
| `revealLine` | 抽卡显影时的揭示文案 |

### 2.2 分卷与数量

| 文件 | 时代 | 数量 | 每门类数量 |
| --- | --- | --- | --- |
| `era1.ts` | 蒙昧时代 | 16 | 4 |
| `era2.ts` | 青铜时代 | 12 | 3 |
| `era3.ts` | 铁器时代 | 12 | 3 |
| `era4.ts` | 帝国时代 | 12 | 3 |
| 合计 | — | **52** | 时代一 16，其余各 12 |

`cards/index.ts` 汇总并导出：

- `ALL_CARDS`：扁平数组；
- `CARD_MAP`：`id -> Card`；
- `CARDS_BY_RARITY`：按稀有度分组；
- `ERA1_CARD_IDS` … `ERA4_CARD_IDS`；
- `getCard`、`getCardsByCategory`、`getEraCards`。

### 2.3 稀有度基准

| 稀有度 | 产出基准 `base` | 重复碎片 | 升级碎片基准 | 抽卡权重 |
| --- | --- | --- | --- | --- |
| 常见 | 0.5 | 5 | 20 | 0.55 |
| 罕见 | 1.2 | 15 | 60 | 0.30 |
| 珍稀 | 3 | 50 | 200 | 0.11 |
| 传世 | 8 | 200 | 600 | 0.035 |
| 奠基 | 25 | 1000 | 2000 | 0.005 |

稀有度基准只决定产出起点，最终产出还要乘以卡牌等级、时代、观测台等级与协同倍率。

## 3. 时代（`src/content/eras.ts`）

| ID | 名称 | 副标题 | 基础产出 (k/m/i) | 节点目标 |
| --- | --- | --- | --- | --- |
| 1 | 蒙昧时代 | 火、语言、石器 | 2 / 1 / 0.5 | 6 |
| 2 | 青铜时代 | 文字、轮子、历法 | 3 / 2 / 1 | 6 |
| 3 | 铁器时代 | 铁、字母、钱币与轴心 | 5 / 3.5 / 1.5 | 6 |
| 4 | 帝国时代 | 丝路、纸、法与天 | 8 / 5 / 3 | 6 |

每个时代还包含：

- `intro`：时代引入文案；
- `palette`：`skyTop / skyBottom / ground / accent`，供场景与过场使用。

`getEraById(id)` 找不到时回退 `ERA1`；`getNextEra(id)` 找不到下一时代时返回 `null`。

## 4. 科技节点（`src/content/nodes.ts`）

### 4.1 结构

```ts
type TechNode = {
  id: string;
  name: string;
  era: number;
  lane: Category | 'cross';
  crossLanes?: Category[];
  kind: 'base' | 'key' | 'synergy';
  requires: {
    cardIds?: string[];   // 全部需要
    anyOf?: string[];     // 任一即可
    nodes?: string[];     // 全部前置节点
    k: number;            // 知识成本
    m: number;            // 材料成本
  };
  effect: { resource: ResourceKey; pct: number };
  unlocksProp?: string;   // 点亮后升级的场景道具
  desc: string;
};
```

### 4.2 分布

| 时代 | 数量 | 结构 |
| --- | --- | --- |
| 蒙昧时代 | 10 | 四学科各 2 个 + 2 个跨学科协同节点 |
| 青铜时代 | 6 | 3 个关键节点 + 2 个基础节点 + 1 个协同节点 |
| 铁器时代 | 6 | 同上 |
| 帝国时代 | 6 | 同上 |
| 合计 | **28** | — |

### 4.3 节点清单

| 时代 | ID | 名称 | 类型 |
| --- | --- | --- | --- |
| 1 | n1_01 | 火种控制 | key |
| 1 | n1_02 | 月相与季节 | base |
| 1 | n1_03 | 石器工艺 | base |
| 1 | n1_04 | 舟与缝纫 | base |
| 1 | n1_05 | 语言的诞生 | key |
| 1 | n1_06 | 洞穴艺术 | base |
| 1 | n1_07 | 万物有灵 | base |
| 1 | n1_08 | 仪式与生死 | base |
| 1 | n1_09 | 围炉叙事 | synergy（科学 × 人文） |
| 1 | n1_10 | 仪式性器物 | synergy（工程 × 哲学） |
| 2 | n2_01 | 铜锡配比 | key |
| 2 | n2_02 | 车轮与道路 | key |
| 2 | n2_03 | 文字的诞生 | key |
| 2 | n2_04 | 历法与灌溉 | base |
| 2 | n2_05 | 犁耕与畜力 | base |
| 2 | n2_06 | 城邦与法典 | synergy |
| 3 | n3_01 | 冶铁与淬火 | key |
| 3 | n3_02 | 字母与书写 | key |
| 3 | n3_03 | 钱币与市场 | base |
| 3 | n3_04 | 拱券与水利 | base |
| 3 | n3_05 | 铁犁与畜力 | base |
| 3 | n3_06 | 轴心与公民 | synergy |
| 4 | n4_01 | 造纸与书写 | key |
| 4 | n4_02 | 驰道与驿传 | key |
| 4 | n4_03 | 丝路与关市 | key |
| 4 | n4_04 | 天文与算学 | base |
| 4 | n4_05 | 官僚与律令 | base |
| 4 | n4_06 | 帝国与天下 | synergy |

每种节点效果都是对某一资源的百分比加成（如 `k +5%`）。跨学科协同节点通常要求两张指定档案与两个前置节点，成本显著更高。

## 5. 遗物（`src/content/relics.ts`）

### 5.1 结构

```ts
type Relic = {
  id: string;
  era: number;
  name: string;
  summary: string;
  propId: string;
  stages: Array<{
    title: string;
    text: string;
    reward: {
      tickets?: number;
      shards?: number;
      resources?: Partial<Resources>;
    };
  }>;
};
```

每处遗物固定 3 个阶段，`relicProgress` 记录 0–3。每次调查只推进一个阶段并发放该阶段奖励；完成第 3 阶段时写入文明纪事。

### 5.2 遗物清单

| 时代 | ID | 名称 | 场景道具 |
| --- | --- | --- | --- |
| 1 | relic_hearth | 火塘余烬 | fire |
| 1 | relic_river | 河岸独木舟 | canoe |
| 1 | relic_stars | 立石星图 | moonStones |
| 2 | relic_forge | 炉壁铜渣 | furnace |
| 2 | relic_city | 城门基石 | gate |
| 2 | relic_temple | 神庙泥板 | tablet |
| 3 | relic_iron | 铁渣与风箱 | ironForge |
| 3 | relic_letters | 字母石刻 | alphabetStone |
| 3 | relic_coin | 市集钱币 | coinMarket |
| 4 | relic_paper | 纸坊残帘 | paperMill |
| 4 | relic_silk | 关市过所 | caravanGate |
| 4 | relic_wall | 烽燧炭痕 | wall |

## 6. 时代抉择（`src/content/choices.ts`）

每个时代一组抉择，玩家只能选择一次，选择结果永久写入 `eraChoices` 并提供持续产出加成。

| ID | 时代 | 标题 | 选项数 |
| --- | --- | --- | --- |
| choice_fire_road | 1 | 火种与迁徙 | 2 |
| choice_bronze_order | 2 | 铸器与刻字 | 3 |
| choice_iron_path | 3 | 铁与文法 | 3 |
| choice_empire_way | 4 | 纸与路 | 3 |

每个选项包含：

- 即时奖励：求知券、碎片、资源；
- 永久加成：`bonus: { resource, pct }`。

`getChoiceBonus(choices)` 累加所有已选项的永久加成，并进入 `getNodeBonus` 的统一加成池。

## 7. 每日委托（`src/content/commissions.ts`）

| ID | 门类 | 标题 | 完成条件 | 奖励 |
| --- | --- | --- | --- | --- |
| com_science | 理科 | 格致院 · 校订星表 | 采用 2 张理科档案 | 6 券 + 60 碎片 |
| com_engineering | 工科 | 天工坊 · 清点器具 | 收录 3 张工科档案 | 6 券 + 60 碎片 |
| com_humanities | 文科 | 人文馆 · 整理口述 | 调查 1 处遗物 | 6 券 + 60 碎片 |
| com_philosophy | 哲学 | 思辨阁 · 设问 | 采用 2 张哲学档案 | 6 券 + 60 碎片 |

> 注：`com_philosophy` 的界面描述文案写的是“采用 1 张”，但 `isComplete` 实际判定为 2 张；修改时需同步文案与条件。

委托按“自然日”限制领取，`todayKey(now)` 生成 `YYYY-M-D` 字符串；`commissions[id]` 保存当天 key，只有 key 不同于今天时才可再次领取。

## 8. 名人（`src/content/notables.ts`）

| ID | 时代 | 名称 | 身份 | 奖励 |
| --- | --- | --- | --- | --- |
| notable_keeper | 1 | 守火者 | 营地的老人 | 15 券 + 40 碎片 |
| notable_scribe | 2 | 泥板书吏 | 神庙的记录者 | 20 券 + 300 碎片 |
| notable_smith | 3 | 游方铁匠 | 带着风箱的匠人 | 25 券 + 600 碎片 |
| notable_translator | 4 | 丝路译僧 | 商路与寺院的译者 | 30 券 + 1000 碎片 |

每位名人只能会见一次，记录在 `notablesMet`；首页文明事务抽屉会展示当前时代未会见的首位名人。

## 9. 画像（`src/content/portraits.ts`）

`PORTRAITS` 共 12 位历史人物，用于抽卡页背景轮播与出处弹窗：

孔子、苏格拉底、阿基米德、希波克拉底、达芬奇、哥白尼、伽利略、牛顿、达尔文、居里夫人、爱因斯坦、屈原。

字段包含 `name / years / field / line / src / source`。图片位于 `public/portraits/*.jpg`，来源为 Wikimedia Commons 公有领域图像。

## 10. 场景道具（`src/content/sceneProps.ts`）

### 10.1 结构

```ts
type SceneProp = {
  id: string;
  name: string;
  layer: 'far' | 'mid' | 'near' | 'fore';
  x: number; y: number; scale: number;   // 1600×900 画布锚点
  sourceCards: string[];                 // 任一卡被采用即出现
  upgradeByNode?: string;                // 节点点亮后切换升级外观
  artId: string;                         // SCENE_ART 中的图形键
};
```

### 10.2 可见性与升级

```ts
isPropVisible(prop, adoptedIds) =
  prop.sourceCards.some(id => adoptedIds.has(id))

getVisibleSceneProps(adoptedIds) =
  SCENE_PROPS.filter(prop => isPropVisible(prop, adoptedIds))
```

- 同一道具可以有多张来源卡，任一被采用即显示；
- `upgradeByNode` 指向科技节点，该节点点亮后 `SceneViewport` 会给道具传入 `lit=true`，切换升级形态；
- `SCENE_PROPS` 共 39 件，覆盖四个时代。

## 11. 内容校验（`src/content/validate.ts`）

`validateContent(): string[]` 返回错误字符串数组，空数组表示通过。校验项：

| 检查 | 说明 |
| --- | --- |
| 卡牌 id 唯一 | 防止重复 |
| 卡牌 `propId` 存在 | 必须指向真实场景道具 |
| 协同双向 | A 声明 B，则 B 必须声明 A |
| 每时代每门类数量 | 时代一 4 张，时代二至四各 3 张 |
| 节点 id 唯一 | 防止重复 |
| 节点档案引用 | `cardIds` / `anyOf` 必须指向真实卡牌 |
| 节点前置引用 | `nodes` 必须存在且不能自引用 |
| 节点无环 | 深度优先检测循环前置 |
| 节点 `unlocksProp` 存在 | 必须指向真实场景道具 |
| 场景道具来源卡 | `sourceCards` 非空且都真实存在 |
| 场景道具 `upgradeByNode` | 必须指向真实节点 |

该函数由 [`src/game/content.test.ts`](../src/game/content.test.ts) 调用，要求 `validateContent()` 返回空数组。

## 12. 内容层的硬性不变量

新增或修改内容时必须保持：

1. 每个时代的门类卡牌数量固定：时代一每门类 4 张，其余时代每门类 3 张；
2. 所有协同关系双向声明；
3. 科技节点前置无环，且不能引用自身；
4. 所有 `cardId`、`nodeId`、`propId` 引用真实存在；
5. 每个场景道具至少有一张来源卡；
6. 卡牌 id、节点 id 全局唯一；
7. `ARTS` 中必须存在卡牌 `art` 对应的图形键，否则回退到火焰图；
8. 新章节/新节点若需要科技树定位，需在 `TechTreeCanvas` 的坐标表或 `CHAPTERS` 中补充位置/文案。
