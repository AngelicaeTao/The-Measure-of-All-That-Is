# 05 UI 页面与组件

## 1. 应用外壳

[`src/App.tsx`](../src/App.tsx) 负责：

1. 调用 `hydrate()` 完成存档水合；
2. 路由变化时滚动到页面顶部；
3. 启动 `useGameLoop()`；
4. 渲染固定 HUD、当前页面、底部导航与离线弹窗。

```tsx
<div className="app-shell">
  <ResourceBar />
  <main>{route 对应页面}</main>
  <BottomNav route={route} />
  <OfflineModal />
</div>
```

水合完成前显示启动文案：`正在开启大档案馆…`。

## 2. 路由与页面

路由由 [`useHashRoute`](../src/hooks/useHashRoute.ts) 提供，类型为：

```ts
type Route = 'home' | 'gacha' | 'civilization' | 'tech' | 'chronicle';
```

| 路由 | 页面 | 核心视图 |
| --- | --- | --- |
| `#/home` | `Home` | 三幕场景轮播 + 文明事务抽屉 |
| `#/gacha` | `Gacha` | 调阅卡池 + 开封演出 |
| `#/civilization` | `Civilization` | 四院观测台 + 每日委托 |
| `#/tech` | `TechTree` | 当前时代科技树 |
| `#/chronicle` | `Chronicle` | 纪事时间线 + 遗物 + 残卷合档 |

无 hash 时自动写入 `#/home`；`navigate(route)` 只修改 hash，不进行组件级路由跳转。

## 3. 页面说明

### 3.1 首页 `Home`

文件：[`src/pages/Home.tsx`](../src/pages/Home.tsx)

主要区域：

| 区域 | 说明 |
| --- | --- |
| 场景轮播 | `SceneCarousel`，按时代展示 3 幕，每幕含文案、场景道具入口、遗物调查、时代推进入口 |
| 时代铭牌 | 显示 `ERA 0X`、时代名与副标题 |
| 文明事务按钮 | 打开全屏抽屉，有可领取目标时显示角标 |
| 文明事务抽屉 | 时代目标、补给、时代抉择、名人来访、卡库、重置、时代推进/终章 |
| 时代过场 | `EraCinematic`，3.6 秒后完成 |
| 时代抉择 | `EraChoiceModal`，存在未选抉择时自动打开 |
| 终章 | `EraCompletionModal`，最终时代完成后打开 |
| 卡库 | `Modal` + `CardFrame` 网格 |
| 档案详情 | `CardDetailModal` |

页面内维护的本地 UI 状态：

```ts
selectedCard    // 档案详情
showLibrary     // 卡库
drawerOpen      // 文明事务
choiceOpen      // 抉择
endingOpen      // 终章
cinematic       // { from, to } 时代过场
toast           // 顶部提示
now             // 每 30 秒刷新的时间，用于补给倒计时
```

主要流程：

- 点击「迈入下一时代」：播放 `playEraFanfare()`，展示过场，520ms 后调用 `advanceEra()`；
- 调查遗物：调用 `investigateRelic`，根据返回的阶段与奖励显示 toast；
- 点击场景道具：通过 `getPropById` 找到来源卡并打开档案详情；
- 领取补给：调用 `claimSupply`，按 8 小时冷却；
- 重置档案：`window.confirm` 后调用 `reset()`；
- 最终时代完成且未确认时，自动打开终章。

### 3.2 抽卡页 `Gacha`

文件：[`src/pages/Gacha.tsx`](../src/pages/Gacha.tsx)

主要功能：

| 功能 | 说明 |
| --- | --- |
| 单抽 / 十连 | 消耗 1 / 10 求知券，调用 `pull(1)` / `pull(10)` |
| 保底进度 | 展示距珍稀、传世、奠基的剩余抽数 |
| 概率弹窗 | 展示稀有度概率与保底规则 |
| 画像轮播 | 每 9 秒切换一位历史人物，预加载全部图片 |
| 音效开关 | 调用 `toggleSfxMuted()`，状态持久化 |
| 补给 | 8 小时一次，+30 券 |
| 最近收录 | 展示本会话最近一次抽卡结果 |
| 出处弹窗 | Wikimedia Commons 来源列表 |
| 开封演出 | `RevealOverlay` |

抽卡按钮会触发震动与音效：

- 单抽：`buzz(10)` + `playSealCrack()`；
- 十连：`buzz([8,24,8])` + `playPaper()`。

### 3.3 文明页 `Civilization`

文件：[`src/pages/Civilization.tsx`](../src/pages/Civilization.tsx)

结构：

1. 顶部文明度、已采用数、已点亮节点、知识产出；
2. 四座观测台卡片：纹章、等级、应用位占用、三种资源产量；
3. 「一键最优」按钮：调用 `adoptOptimal()`；
4. 每日委托面板：四条委托的完成/领取状态。

点击观测台打开 [`HallDrawer`](../src/components/Hall/HallDrawer.tsx)：

- 展示该门类已采用槽位；
- 撤下 / 采用卡牌；
- 扩建观测台（最高 5 级）；
- 显示该门类产量；
- 无档案时可直接跳转抽卡页。

### 3.4 科技树页 `TechTree`

文件：[`src/pages/TechTree.tsx`](../src/pages/TechTree.tsx)

结构：

- 当前时代名称、节点进度、知识产出；
- 加成徽章（知识/材料/影响力百分比 + 已点亮节点效果）；
- 「定位可点亮」按钮：选中第一个可用节点；
- `TechTreeCanvas`：SVG 科技树；
- 状态图例；
- `NodeDrawer`：节点详情与点亮。

`TechTreeCanvas` 的固定布局：

```text
viewBox: 0 0 1200 390
泳道 y:  science 70 / engineering 160 / humanities 250 / philosophy 340
层级 x:  根基 300 / 发展 640 / 协同 1000
```

科技节点状态由 `getNodeStatus` 计算，颜色由 `is-lit / is-available / is-locked / is-missing-cards / is-insufficient` 类名驱动。

### 3.5 纪事页 `Chronicle`

文件：[`src/pages/Chronicle.tsx`](../src/pages/Chronicle.tsx)

结构：

1. 残卷合档：消耗 3 残卷随机获得一张未拥有的常见/罕见卡；
2. 遗物调查概览：当前时代三处遗物的阶段进度；
3. 文明纪事列表：按时间倒序展示，最多 80 条；
4. 底部碎片提示。

纪事类型与字形：

| 类型 | 标签 | 字形 |
| --- | --- | --- |
| era | 时代 | 纪 |
| relic | 遗物 | 物 |
| notable | 来访 | 客 |
| commission | 委托 | 委 |
| choice | 抉择 | 择 |
| tech | 科技 | 技 |
| cards | 档案 | 档 |
| supply | 补给 | 给 |

## 4. 组件目录

### 4.1 HUD

| 组件 | 关键行为 |
| --- | --- |
| `ResourceBar` | 订阅 `save` 与 `useProduction()`；展开后展示基础产出、档案产出与节点加成 |
| `BottomNav` | 五个路由按钮；当前路由 `is-active` 与 `aria-current="page"` |
| `OfflineModal` | 由 `offlineReport` 驱动；展示离线时长、资源、8 小时上限提示 |

### 4.2 卡牌组件

| 组件 | 关键行为 |
| --- | --- |
| `CardFrame` | 纯展示按钮；`mini` 用于小卡；`adopted` 高亮；`owned=false` 显示锁定态；稀有度决定配色类名 |
| `CardDetailModal` | 采用/撤下、碎片精研、协同列表、精研等级与产出倍率；错误提示由本地 `error` 管理 |
| `CardArt` | 通过 `ART[art]` 查表渲染 100×100 SVG；未知 `art` 回退火焰 |

### 4.3 场景组件

| 组件 | 关键行为 |
| --- | --- |
| `SceneCarousel` | 三幕横向滚动；支持箭头、圆点、左右方向键、滚动同步；每幕绑定遗物与场景道具 |
| `ChapterBackdrop` | 根据 `e{eraId}-{chapter}` 取天空/地面/强调色，渲染独立 SVG 背景 |
| `EraCinematic` | 纯展示过场，`setTimeout(onDone, 3600)` |
| `SceneViewport` | 旧版综合视窗，读取已采用卡渲染道具；当前未接入路由 |
| `SceneLayers` | 旧版场景图层（天空、月亮、山体、地面、尘埃） |
| `props.tsx` | `SCENE_ART` 注册 39 种道具图形；`lit` 控制升级形态 |

### 4.4 观测台与科技树

| 组件 | 关键行为 |
| --- | --- |
| `HallInstrument` | 四门类纹章 SVG，用 `currentColor` 继承门类色 |
| `HallDrawer` | 采用/撤下、扩建；Esc 关闭；锁定背景滚动 |
| `TechTreeCanvas` | 计算节点坐标与连线路径；节点可点击/回车/空格打开详情 |
| `NodeDrawer` | 展示前置节点、必需/任一档案、资源缺口、效果与场景升级；点亮成功后关闭 |

### 4.5 抽卡演出 `RevealOverlay`

文件：[`src/components/Gacha/RevealOverlay.tsx`](../src/components/Gacha/RevealOverlay.tsx)

阶段状态机：

```mermaid
stateDiagram-v2
  [*] --> sealed
  sealed --> breaking: 900ms / 开裂音
  breaking --> ceremony: 高稀有度且非十连
  breaking --> revealing: 普通或十连
  ceremony --> revealing
  revealing --> summary
  summary --> [*]: 关闭并 clearPull
```

关键规则：

- 根据最高稀有度决定显影时长（常见 1300ms → 奠基 3300ms）；
- 十连模式逐张点开，最后一张后才进入汇总；支持自动播放；
- 每条结果可点击查看档案详情；
- 存在新手赠送卡时，结果列表追加 `gift`；
- 系统偏好 `prefers-reduced-motion: reduce` 时直接进入汇总；
- 关闭时调用 `clearPull()` 清空 Store 中的临时结果。

### 4.6 通用组件

| 组件 | 关键行为 |
| --- | --- |
| `Modal` | `createPortal` 到 body；Esc 关闭；打开时锁定 `body.overflow`；支持标题、页脚、宽版 |
| `EraChoiceModal` | 展示选项的即时收益与永久加成；选择后由父级调用 `resolveChoice` |
| `EraCompletionModal` | 统计馆藏、点亮、采用、遗物、抉择、纪事；提供「翻阅纪事」与「继续经营」 |

## 5. 关键交互流程

### 5.1 采用与产出

```text
HallDrawer/CardDetailModal -> toggleAdopt
  -> 槽位不足：返回 false，组件展示错误
  -> 成功：save.cards[id].adopted 翻转，持久化
  -> ResourceBar / Civilization / Scene 重新渲染
```

### 5.2 点亮科技节点

```text
TechTreeCanvas -> 点击节点 -> NodeDrawer
  -> getNodeStatus 展示缺项
  -> lightNode(nodeId)
     -> 扣 k / m
     -> litNodesByEra 追加
     -> 记录纪事
     -> 最终时代完成时追加终章纪事
  -> 成功关闭抽屉
```

### 5.3 时代推进

```text
Home 事务抽屉 / 最后一幕
  -> canAdvanceEra(save)
  -> handleAdvance: 播放 fanfare + 展示 EraCinematic
  -> 520ms 后 advanceEra()
  -> eraId + 1，写入新时代表，追加纪事
  -> 页面重新渲染新场景
```

### 5.4 终章

```text
lightNode 使最终时代节点达标
  -> isFinalEraComplete(save)
  -> Home 自动打开 EraCompletionModal
  -> acknowledgeEnding() 写入 completedAt
  -> 仍可继续抽卡、精研、调查与生产
```

## 6. 样式体系

### 6.1 设计令牌

[`tokens.css`](../src/styles/tokens.css) 定义：

- 深色档案馆底色：`--bg / --surface / --border`；
- 纸张与墨色：`--paper / --ink / --line`；
- 档案色：`--bronze / --patina / --indigo / --seal / --gold`；
- 稀有度色：`--rarity-common` … `--rarity-foundational`；
- 字体：衬线、无衬线、等宽三套；
- 尺寸：`--hud-h / --nav-h / --maxw / --radius`；
- 阴影与缓动：`--shadow-paper / --shadow-deep / --ease-heavy / --ease-seal`。

### 6.2 样式文件分工

| 文件 | 内容 |
| --- | --- |
| `tokens.css` | 变量与主题 |
| `global.css` | 重置、HUD、页面骨架、首页、抽卡、文明、科技树、纪事等主布局 |
| `ui.css` | 组件细节、动画、响应式、群幕场景、文明事务、时代过场、委托、抉择、终章 |

### 6.3 视觉与响应式

- 卡牌、纹章、场景道具、科技树全部为 SVG，缩放不失真；
- 首页场景为横向 scroll-snap 轮播，移动端可滑动；
- 科技树画布在窄屏可横向滚动；
- HUD 与底部导航固定高度，由 `--hud-h / --nav-h` 控制；
- 动效包含火漆开裂、纸张显影、印章落下、尘埃漂浮、时代过场余烬等。

## 7. 可访问性

代码中已有的可访问性处理：

- 模态框使用 `role="dialog"` + `aria-modal="true"`；
- 关闭按钮、导航按钮、资源条均有 `aria-label`；
- 当前路由使用 `aria-current="page"`；
- 卡牌按钮描述“名称、门类、类型、稀有度”；
- 科技节点支持 Tab 聚焦与 Enter/Space 打开；
- 首页场景支持左右方向键切换章节；
- 抽卡演出尊重 `prefers-reduced-motion`；
- 提示信息使用 `role="status"` 与 `aria-live="polite"`。

可继续改进的点：`SceneViewport` 等旧组件未接入；部分自定义 SVG 图形可用 `title/desc` 增强语义。
