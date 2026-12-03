# 01 整体架构

## 1. 系统边界

应用是一个**无后端的单页应用（SPA）**。运行时只依赖浏览器提供的：

- `localStorage`：存档持久化；
- Web Audio API：音效合成；
- `window.location.hash`：页面路由；
- `navigator.vibrate`：移动端震动（可选能力）。

```mermaid
flowchart TB
  subgraph Browser[浏览器]
    UI[React 页面与组件]
    Store[Zustand 全局 Store]
    Domain[领域纯函数<br/>economy / gacha / save / techTree / progression]
    Content[静态内容数据<br/>卡牌 / 节点 / 遗物 / 抉择 ...]
    LS[(localStorage)]
    WA[Web Audio API]
    Hash[location.hash]
  end
  UI -->|读取 save / 调用动作| Store
  Store --> Domain
  Domain --> Content
  Store --> LS
  Domain --> LS
  UI --> WA
  UI --> Hash
  Hash --> UI
```

**没有网络请求。** 页面刷新后，全部状态从 `localStorage` 恢复；首次进入时创建新存档。

## 2. 分层结构

| 层 | 目录 | 职责 | 依赖方向 |
| --- | --- | --- | --- |
| 入口层 | `index.html`、`src/main.tsx` | 挂载 React、加载全局样式 | → 应用壳 |
| 应用壳 | `src/App.tsx` | 路由分发、HUD、底部导航、离线弹窗、启动水合 | → pages / hooks / components |
| 页面层 | `src/pages/*` | 组合业务视图，订阅 Store，处理页面级交互 | → components / game / content |
| 组件层 | `src/components/*` | 可复用的展示与交互单元 | → game / content / hooks / lib |
| 领域层 | `src/game/*` | 类型、状态机、经济、抽卡、存档、科技树、进度 | → content 的只读数据 |
| 内容层 | `src/content/*` | 卡牌、时代、节点、遗物、抉择、委托等静态内容 | → `game/types` |
| 基础设施 | `src/hooks/*`、`src/lib/*`、`src/audio/*` | 游戏循环、hash 路由、音效、震动 | → game / 浏览器 API |
| 样式层 | `src/styles/*` | 设计令牌、布局、组件样式、响应式 | — |

依赖总体自上而下。**内容层不依赖 React**，**领域层不依赖 UI**，这使得绝大多数据逻辑可以独立单元测试。

## 3. 启动时序

```mermaid
sequenceDiagram
  participant HTML as index.html
  participant Main as main.tsx
  participant App as App.tsx
  participant Store as useGameStore
  participant Save as save.ts
  participant Loop as useGameLoop
  participant Page as 当前路由页面

  HTML->>Main: 加载 /src/main.tsx
  Main->>Main: 引入 tokens.css / global.css / ui.css
  Main->>App: ReactDOM.createRoot(...).render(<App/>)
  App->>Store: hydrate()
  Store->>Save: loadSave()
  Save-->>Store: SaveV1（含迁移与清洗）
  Store->>Save: settleOffline(save, now, getProduction(save))
  Save-->>Store: { save, report }
  alt report 存在
    Store->>Save: saveToStorage(save)
    Store->>Store: set({ offlineReport: report })
  end
  Store-->>App: hydrated = true
  App->>Loop: useGameLoop()
  App->>Page: 渲染 route 对应页面
  Loop->>Store: 每 1000ms tick()
```

关键点：

1. `useGameStore` 创建时即持有 `createNewSave()`，但 `hydrated=false`；
2. `App` 在 `useEffect` 中调用一次 `hydrate()`；
3. `hydrate` 先读取存档，再按 `lastSeenAt` 做**离线结算**；
4. `useGameLoop` 在 App 挂载时即建立定时器，但 `tick()` 在水合前会直接返回；
5. 未完成水合前，`App` 只渲染 `正在开启大档案馆…`；水合完成后才挂载路由页面并开始累加资源。

## 4. 运行时循环

`useGameLoop` 在组件挂载后建立三个监听：

| 触发 | 行为 |
| --- | --- |
| `setInterval(1000)` | 调用 `tick()`，按秒累加资源 |
| `visibilitychange`（页面隐藏） | 调用 `saveNow()` 立即存档 |
| `visibilitychange`（页面恢复） | 调用 `tick()` 补算 |
| `beforeunload` | 调用 `saveNow()` |

`tick()` 的逻辑：

```text
delta = clamp(now - lastTickAt, 0, 5000ms)
production = getProduction(save)       // 纯函数派生
gain = production.total * delta / 1000
resources += gain
若距上次持久化 >= 10s：写入 localStorage
更新 lastTickAt / lastPersistAt
```

注意：

- 单次 tick 的 `delta` 上限为 5 秒，避免长时间阻塞后一次性爆炸式增长；
- 真正的长时间离线收益由 `settleOffline` 在启动时按 50% 效率、最多 8 小时结算；
- `getProduction` 每次都从存档与静态内容重新计算，不维护增量缓存。

## 5. 状态管理模型

只有一个 Zustand Store：`useGameStore`。

```text
GameStore
├── save: SaveV1              // 唯一的权威游戏状态
├── hydrated: boolean          // 是否完成水合
├── offlineReport             // 离线结算报告（一次性 UI 状态）
├── lastPull / lastGift       // 最近抽卡结果（一次性 UI 状态）
├── lastTickAt / lastPersistAt// 循环节流用的时间戳
└── actions...                // 所有状态变更入口
```

设计原则：

- **单一数据源**：页面不维护游戏进度副本，全部从 `state.save` 派生；
- **动作内聚**：所有修改存档的动作都在 Store 内完成「校验 → 计算 → 生成新 save → 持久化 → set」；
- **不可变更新**：每次动作都创建新的 `SaveV1` 对象，便于 React 订阅与测试；
- **派生优先**：产出、文明度、节点状态等由纯函数即时计算，不写入存档。

## 6. 数据流

以「采用一张卡牌」为例：

```mermaid
sequenceDiagram
  participant UI as HallDrawer / CardDetailModal
  participant Store as store.toggleAdopt
  participant Eco as economy.getHallSlots
  participant LS as localStorage
  participant View as ResourceBar / Civilization

  UI->>Store: toggleAdopt(cardId)
  Store->>Store: 校验已拥有、槽位是否已满
  Store->>Eco: getHallSlots(save, category)
  Eco-->>Store: 槽位数
  Store->>Store: 生成新 save（翻转 adopted）
  Store->>LS: saveToStorage(save)
  Store-->>UI: true / false
  Store->>View: set({ save }) 触发订阅更新
  View->>Eco: getProduction(save) 重新派生产出
```

以「点亮科技节点」为例：

```text
NodeDrawer -> store.lightNode(nodeId)
  -> techTree.getNodeById / canLightNode
  -> 扣减 k / m
  -> litNodesByEra[era] 追加节点 id
  -> 写入文明纪事（tech 条目）
  -> 若完成最终时代，再写入 era 条目
  -> saveToStorage + set
```

## 7. 路由

项目没有使用 React Router，而是自研极简 hash 路由：

- 路由类型：`home | gacha | civilization | tech | chronicle`；
- `useHashRoute` 监听 `hashchange`；
- URL 形如 `#/home`、`#/gacha`；
- 无 hash 时用 `history.replaceState` 写入 `#/home`；
- `navigate(route)` 通过修改 `window.location.hash` 跳转。

`App` 根据 route 条件渲染对应页面，不卸载 HUD 与底部导航。

## 8. 渲染策略

### 8.1 React

- 页面级组件直接订阅 `save`；
- 高频资源刷新集中在 `ResourceBar` 与页面少量数值处；
- 模态框通过 `createPortal` 挂载到 `document.body`；
- 大部分视觉为 SVG，避免位图资源与加载抖动。

### 8.2 SVG 美术

| 文件 | 用途 |
| --- | --- |
| `components/Card/CardArt.tsx` | 52 张卡牌的铜版线稿，按 `card.art` 键选择 |
| `components/Scene/ChapterBackdrop.tsx` | 每个时代每一幕的远景背景 |
| `components/Scene/props.tsx` | 39 种场景道具的 SVG 图形 |
| `components/Scene/SceneLayers.tsx` | 旧版综合场景视窗的天空/地面/山体图层 |
| `components/Hall/HallInstrument.tsx` | 四院观测台纹章 |

### 8.3 样式

- `styles/tokens.css`：设计令牌（颜色、字体、尺寸、阴影、缓动）；
- `styles/global.css`：全局重置、HUD、页面骨架、主要页面布局；
- `styles/ui.css`：组件补充样式与响应式规则；
- 主题是“深夜档案馆 + 纸张档案”的深色纸墨风。

## 9. 关键架构决策

| 决策 | 原因 | 影响 |
| --- | --- | --- |
| 纯前端 + localStorage | 单机放置游戏，无需服务端 | 换设备/清缓存会丢档；无排行榜 |
| 单一 Zustand Store | 状态集中、测试简单 | Store 文件较大，动作需保持内聚 |
| 内容与逻辑分离 | 便于批量扩展卡牌/节点 | 内容引用需通过 `validateContent` 校验 |
| 派生而非缓存产出 | 避免状态不一致 | 每次渲染/结算重新计算，卡池大时有成本 |
| SVG 程序化美术 | 无外部图片依赖、风格统一 | 文件较大，图形需手写 |
| 自研 hash 路由 | 依赖极少、静态部署简单 | 无嵌套路由/守卫等能力 |
| 存档全面清洗 | 防止旧档/脏数据导致崩溃 | 每次加载都有序列化与字段校验成本 |

## 10. 已知边界与注意点

- `components/Scene/SceneViewport.tsx` 是旧版综合场景视图，当前路由未引用；实际首页使用 `SceneCarousel`。`SceneLayers`、`props.tsx` 的 `SCENE_ART` 目前只被该旧组件使用。
- `SaveV1.version` 固定为 `1`；新增字段应补充 `sanitizeSave` 默认值，破坏性变更需升级版本与迁移分支。
- 内容完整性由 `src/game/content.test.ts` 中的 `validateContent()` 守护；新增内容后必须跑测试。
- 音频需要用户手势后才能创建/恢复 `AudioContext`，因此抽卡与时代过场都发生在点击之后。
