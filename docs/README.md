# 《万物的尺度》Code Wiki

> 在档案馆中收集人类知识，重建文明。

本文档面向接手、维护或扩展本项目的开发者，系统性说明项目的整体架构、模块职责、关键函数、内容体系、数据持久化、依赖关系与运行方式。

## 项目定位

《万物的尺度 · 人类知识编年》是一款**纯前端、单机、浏览器运行**的放置 + 抽卡 + 文明经营游戏。

- 玩家通过「调阅档案」抽取人类历史上的知识卡牌；
- 把卡牌采用进四座观测台（理科 / 工科 / 文科 / 哲学），获得持续资源产出；
- 用资源点亮科技树节点，推进四个时代；
- 在首页场景中调查遗物、见证名人来访、做出时代抉择、完成委托；
- 所有进度保存在浏览器 `localStorage`，无后端、无账号体系。

## 技术栈

| 类别 | 技术 | 版本 |
| --- | --- | --- |
| UI 框架 | React | 18.3.1 |
| 状态管理 | Zustand | 4.5.5 |
| 构建工具 | Vite | 5.4.10 |
| 语言 | TypeScript | 5.6.3 |
| 测试 | Vitest | 2.1.4 |
| 路由 | 自研 hash 路由 | — |
| 视觉 | 手写 SVG + CSS 变量 | — |
| 音频 | Web Audio API 实时合成 | — |

项目没有引入 UI 组件库、路由库、动画库或音频资源文件；所有画面与音效均由代码生成。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:5173
```

其他命令：

```bash
npm run build    # tsc --noEmit && vite build
npm run preview  # 预览生产构建
npm test         # vitest run
```

详见 [运行与测试](./08-running-and-testing.md)。

## 核心数据规模

| 内容 | 数量 | 说明 |
| --- | --- | --- |
| 时代 | 4 | 蒙昧、青铜、铁器、帝国 |
| 卡牌 | 52 | 时代一 16 张，时代二至四各 12 张 |
| 科技节点 | 28 | 时代一 10 个，其余时代各 6 个 |
| 遗物 | 12 | 每时代 3 处，每处 3 个调查阶段 |
| 场景道具 | 39 | 统一 1600×900 画布 |
| 时代抉择 | 4 | 每时代 1 组 |
| 名人 | 4 | 每时代 1 位 |
| 四院委托 | 4 | 每院 1 条每日委托 |
| 名人画像 | 12 | 本地 `public/portraits` |

## 核心循环

```mermaid
flowchart LR
  A[调阅/抽卡] --> B[获得档案卡]
  B --> C[采用到四院观测台]
  C --> D[持续产出 知识/材料/影响力]
  D --> E[点亮科技节点]
  E --> F[达成时代目标]
  F --> G[迈入下一时代]
  G --> A
  D --> H[扩建观测台/精研卡牌]
  A --> I[重复卡转碎片/残卷]
  I --> H
  I --> J[残卷合档]
  J --> B
  B --> K[采用后出现在场景]
  K --> L[调查遗物/触发叙事]
  L --> D
```

## 文档导航

| 文档 | 内容 |
| --- | --- |
| [01 整体架构](./01-architecture.md) | 分层架构、启动流程、运行时循环、数据流、渲染策略 |
| [02 模块职责](./02-modules.md) | 目录结构、各模块职责与关键导出 |
| [03 核心 API](./03-core-api.md) | 类型定义、Store 动作、经济/抽卡/存档/科技树函数 |
| [04 内容体系](./04-content-system.md) | 卡牌、时代、节点、遗物、抉择、委托、场景道具、校验 |
| [05 UI 页面与组件](./05-ui-pages-and-components.md) | 五个页面、组件目录、交互流程、样式体系 |
| [06 数据持久化与数值](./06-persistence-and-balance.md) | 存档结构、迁移清洗、离线结算、经济与抽卡数值 |
| [07 依赖关系](./07-dependencies.md) | 包依赖、内部模块依赖图、分层约束 |
| [08 运行与测试](./08-running-and-testing.md) | 安装、脚本、构建、测试、部署、排错 |
| [09 开发扩展指南](./09-development-guide.md) | 新增卡牌/节点/时代/遗物等内容的步骤与检查清单 |

## 源码入口

- 应用入口：[`src/main.tsx`](../src/main.tsx)
- 根组件：[`src/App.tsx`](../src/App.tsx)
- 全局状态：[`src/game/store.ts`](../src/game/store.ts)
- 类型与常量中心：[`src/game/types.ts`](../src/game/types.ts)
- 内容总索引：[`src/content/cards/index.ts`](../src/content/cards/index.ts)、[`src/content/nodes.ts`](../src/content/nodes.ts)

## 推荐阅读顺序

1. 先读 [整体架构](./01-architecture.md)，建立分层与数据流心智模型；
2. 再读 [核心 API](./03-core-api.md)，理解 Store 与领域函数的边界；
3. 修改内容前读 [内容体系](./04-content-system.md) 与 [开发扩展指南](./09-development-guide.md)；
4. 调整数值前读 [数据持久化与数值](./06-persistence-and-balance.md)；
5. 修改界面前读 [UI 页面与组件](./05-ui-pages-and-components.md)。
