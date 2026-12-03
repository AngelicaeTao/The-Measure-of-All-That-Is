# 07 依赖关系

## 1. npm 依赖

### 1.1 运行时依赖

| 包 | 版本 | 用途 |
| --- | --- | --- |
| `react` | 18.3.1 | UI 组件与渲染 |
| `react-dom` | 18.3.1 | DOM 渲染、`createPortal` |
| `zustand` | 4.5.5 | 全局状态管理 |

项目**没有**引入路由库、UI 组件库、图标库、动画库、日期库或音频库。

### 1.2 开发依赖

| 包 | 版本 | 用途 |
| --- | --- | --- |
| `typescript` | 5.6.3 | 类型检查与编译 |
| `vite` | 5.4.10 | 开发服务器与生产构建 |
| `@vitejs/plugin-react` | 4.3.3 | React JSX 转换与 Fast Refresh |
| `vitest` | 2.1.4 | 单元测试 |
| `@types/react` | 18.3.12 | React 类型 |
| `@types/react-dom` | 18.3.1 | ReactDOM 类型 |

Vite 5 与 Vitest 2 建议使用 Node.js 18+（推荐 20 LTS）。

## 2. 内部模块依赖图

```mermaid
flowchart TD
  main[main.tsx] --> App[App.tsx]
  App --> store[game/store.ts]
  App --> loop[hooks/useGameLoop.ts]
  App --> route[hooks/useHashRoute.ts]
  App --> hud[components/HUD/*]
  App --> pages[pages/*]

  pages --> components[components/*]
  pages --> store
  pages --> content[content/*]
  pages --> audio[audio/eraFanfare.ts]
  pages --> route

  components --> store
  components --> economy[game/economy.ts]
  components --> techTree[game/techTree.ts]
  components --> content
  components --> hooks[hooks/useProduction.ts]
  components --> sfx[lib/sfx.ts]

  hud --> loop
  hud --> economy
  hud --> store

  loop --> store

  store --> economy
  store --> gacha[game/gacha.ts]
  store --> techTree
  store --> progression[game/progression.ts]
  store --> save[game/save.ts]
  store --> rng[game/rng.ts]
  store --> content

  economy --> content
  economy --> techTree
  economy --> types[game/types.ts]

  gacha --> types
  gacha --> rng

  save --> types
  save --> economy
  save --> content

  progression --> content
  progression --> economy
  progression --> techTree
  progression --> types

  techTree --> types
  techTree --> content

  content --> types

  sfx --> webAudio[Web Audio API]
  audio --> sfx
```

## 3. 分层依赖约束

| 层 | 允许依赖 | 禁止依赖 |
| --- | --- | --- |
| `src/game` | `src/content`、`src/game/types`、浏览器存储（仅 `save.ts`） | React、DOM、路由、组件 |
| `src/content` | `src/game/types` | React、Store、浏览器 API |
| `src/components` | `game`、`content`、`hooks`、`lib` | 直接读写 `localStorage` |
| `src/pages` | `components`、`game`、`content`、`hooks`、`audio` | 直接修改 `save` 字段（应调用 Store 动作） |
| `src/hooks` | `game` | 组件 |
| `src/lib` / `src/audio` | 浏览器 API | 游戏状态 |

这条约束的实际收益：

- `game/*` 与 `content/*` 可在 Node 环境下用 Vitest 测试；
- 组件可以替换而不影响数值规则；
- 存档格式变化集中在 `save.ts`。

## 4. 关键共享单例

| 单例 | 位置 | 说明 |
| --- | --- | --- |
| `useGameStore` | `game/store.ts` | Zustand Store，全局唯一 |
| `CARD_MAP` | `content/cards/index.ts` | 卡牌 id → 卡牌，所有引用查询入口 |
| `ALL_CARDS` | `content/cards/index.ts` | 全卡池，抽卡与展示使用 |
| `TECH_NODES` | `content/nodes.ts` | 全节点数组，科技树与校验使用 |
| `RELIC_MAP` | `content/relics.ts` | 遗物 id → 遗物 |
| `COMMISSION_MAP` | `content/commissions.ts` | 委托 id → 委托 |
| `ERA_CHOICE_MAP` | `content/choices.ts` | 抉择 id → 抉择 |
| `NOTABLE_MAP` | `content/notables.ts` | 名人 id → 名人 |
| `SCENE_PROP_MAP` | `content/sceneProps.ts` | 场景道具 id → 道具 |
| `SCENE_ART` | `components/Scene/props.tsx` | 道具图形键 → SVG 组件 |
| `PORTRAITS` | `content/portraits.ts` | 画像轮播数据 |

这些 Map/Array 在模块加载时一次性构建，运行时只读。

## 5. 外部浏览器 API

| API | 使用位置 | 用途 |
| --- | --- | --- |
| `localStorage` | `game/save.ts`、`lib/sfx.ts` | 存档与静音设置 |
| `Web Audio API` | `lib/sfx.ts`、`audio/eraFanfare.ts` | 实时合成音效 |
| `crypto.getRandomValues` | `game/rng.ts` | 随机种子 |
| `window.location.hash` | `hooks/useHashRoute.ts` | 路由 |
| `history.replaceState` | `hooks/useHashRoute.ts` | 默认路由写入 |
| `document.visibilitychange` | `hooks/useGameLoop.ts` | 页面隐藏存档/恢复补算 |
| `beforeunload` | `hooks/useGameLoop.ts` | 离开前存档 |
| `navigator.vibrate` | `lib/sfx.ts` | 移动端震动（能力检测后调用） |
| `matchMedia('(prefers-reduced-motion)')` | `components/Gacha/RevealOverlay.tsx` | 减少动效 |
| `window.matchMedia` / `AudioContext` | 音效模块 | 能力检测与上下文恢复 |

## 6. 构建与测试链路

```text
npm run dev
  └─ vite
      ├─ @vitejs/plugin-react（JSX/Fast Refresh）
      └─ src/main.tsx 作为入口

npm run build
  ├─ tsc --noEmit（strict 类型检查）
  └─ vite build（Rollup 打包到 dist/）

npm test
  └─ vitest run
      ├─ environment: node
      └─ include: src/**/*.test.ts
```

## 7. 依赖风险与注意点

1. **React 18 与 Zustand 4 均为固定小版本**，升级时需检查 `create` API 与 React 类型；
2. **无锁版本（`^` / `~`）**：`package.json` 使用精确版本（无前缀），`package-lock.json` 锁定依赖树；
3. **测试环境是 `node`**，涉及 DOM 的组件没有单元测试，修改 UI 主要依赖手工验证；
4. **没有 ESLint/Prettier 配置**，代码风格依赖现有约定；
5. **`tsc --noEmit` 在构建前执行**，类型错误会阻断生产构建；
6. **静态资源路径**：画像位于 `public/portraits`，代码中使用 `/portraits/*.jpg`，部署时需保证站点根路径正确。
