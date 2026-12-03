# 08 运行与测试

## 1. 环境要求

- Node.js 18+（Vite 5 / Vitest 2 要求，推荐 20 LTS）
- npm（仓库包含 `package-lock.json`）
- 现代浏览器（支持 ES2020、CSS 变量、SVG、Web Audio）

## 2. 安装与启动

```bash
npm install
npm run dev
```

开发服务器配置在 [`vite.config.ts`](../vite.config.ts)：

```ts
server: {
  host: '0.0.0.0',
  port: 5173,
}
```

因此可通过 `http://localhost:5173` 或局域网地址访问。

## 3. npm 脚本

| 脚本 | 命令 | 说明 |
| --- | --- | --- |
| `npm run dev` | `vite` | 启动开发服务器 |
| `npm run build` | `tsc --noEmit && vite build` | 先严格类型检查，再产出 `dist/` |
| `npm run preview` | `vite preview` | 预览生产构建 |
| `npm test` | `vitest run` | 单次运行全部测试 |
| `npm run test:watch` | `vitest` | 监听模式 |

## 4. 构建产物

```bash
npm run build
```

流程：

1. `tsc --noEmit` 使用 [`tsconfig.json`](../tsconfig.json) 做类型检查；
2. `vite build` 打包到 `dist/`；
3. 入口为 [`index.html`](../index.html)，脚本入口 `/src/main.tsx`。

TS 配置要点：

- `target: ES2020`
- `module: ESNext`、`moduleResolution: Bundler`
- `jsx: react-jsx`
- `strict: true`
- `noEmit: true`
- `types: ["vite/client"]`
- `include: ["src"]`

## 5. 测试

### 5.1 配置

[`vite.config.ts`](../vite.config.ts) 中的 Vitest 配置：

```ts
test: {
  environment: 'node',
  include: ['src/**/*.test.ts'],
}
```

- 测试环境为 **Node**，不加载 DOM；
- 只匹配 `.test.ts`，不包含 `.test.tsx`；
- 目前共有 6 个测试文件。

### 5.2 测试文件与覆盖范围

| 文件 | 主要覆盖 |
| --- | --- |
| [`src/game/store.test.ts`](../src/game/store.test.ts) | 观测台槽位限制、一键最优、抽卡与保底、卡牌升级、时代推进、重置等 |
| [`src/game/economy.test.ts`](../src/game/economy.test.ts) | 单卡产出公式、基础产出、槽位、文明度、最优采用 |
| [`src/game/gacha.test.ts`](../src/game/gacha.test.ts) | 长时间抽卡下保底间隔、稀有度权重、新手十连、重复碎片 |
| [`src/game/save.test.ts`](../src/game/save.test.ts) | 新档、清洗、迁移、序列化、读写、离线结算 |
| [`src/game/techTree.test.ts`](../src/game/techTree.test.ts) | 节点状态优先级、点亮条件、前置链 |
| [`src/game/content.test.ts`](../src/game/content.test.ts) | 内容数量、ID 唯一、协同双向、节点无环、引用完整 |

### 5.3 运行

```bash
npm test
```

修改内容或数值后，至少应运行：

```bash
npm test
npm run build
```

### 5.4 测试没有覆盖的部分

- React 组件渲染与交互；
- CSS 布局与响应式；
- Web Audio 音效；
- 浏览器 `localStorage` 的真实配额行为（测试使用内存实现）；
- 首页轮播、抽卡演出等时序动画。

这些部分需要手工验证。

## 6. 本地手工验证清单

### 6.1 首次启动

1. 清空站点 `localStorage` 或使用无痕窗口；
2. 打开首页，应看到启动文案后进入蒙昧时代；
3. 顶部资源为 0 / 0 / 0，求知券 30；
4. 首次抽卡十连应触发新手保底，并可能赠送“火的使用”。

### 6.2 核心循环

1. 抽卡获得若干卡牌；
2. 到「文明」页采用 2–3 张卡；
3. 观察顶部资源每秒增长；
4. 到「科技树」点亮可用节点；
5. 点亮 6 个节点后，首页出现「迈入青铜时代」；
6. 推进时代，确认过场、场景与科技树切换。

### 6.3 存档

1. 刷新页面，进度应保留；
2. 隐藏标签页再恢复，资源应继续增长；
3. 离线超过 60 秒再回来，应弹出编修日志；
4. 检查 `localStorage` 中是否存在 `wanshu:save:v1`。

### 6.4 终章

1. 点亮最终时代 6 个节点；
2. 应出现终章弹窗；
3. 点击「继续经营」后仍可抽卡、精研、调查遗物。

## 7. 部署

项目是纯静态站点，`dist/` 可部署到任意静态托管：

```bash
npm run build
# 将 dist/ 上传到静态服务器
```

由于路由使用 hash（`#/gacha`），**不需要服务端 rewrite**。只需保证：

- `index.html` 可访问；
- `assets/` 与 `portraits/` 的路径位于站点根路径；
- 如果部署在子路径，需要同步调整 Vite `base` 与画像路径。

## 8. 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 页面空白 | Node 版本过低或依赖未安装 | 检查 Node 18+，重新 `npm install` |
| 刷新后进度丢失 | 浏览器禁用 localStorage / 无痕模式 | 使用普通窗口并允许站点存储 |
| 存档不更新 | localStorage 配额满或写入异常 | `saveToStorage` 返回 `false` 时不会抛错；清理站点数据后重试 |
| 抽卡没声音 | 浏览器要求用户手势后才能播放；或已静音 | 点击页面后重试，检查 `wanshu:sfx:v1` |
| 画像 404 | 部署子路径或未复制 `public/portraits` | 确认 `/portraits/*.jpg` 可访问 |
| 构建失败 | TypeScript 严格类型错误 | 先运行 `npx tsc --noEmit` 定位 |
| 测试数量断言失败 | 新增/删除卡牌、节点、场景道具 | 同步更新 `content.test.ts` 的期望值 |
| 首页场景不显示 | 当前时代没有对应 `CHAPTERS` 配置 | 检查 `SceneCarousel` 的章节表 |
| 科技树节点重叠 | 新节点未配置坐标 | 在 `TechTreeCanvas` 的 `ERA*_POS` 中补充位置 |

## 9. 重置数据

游戏内：首页 →「文明事务」→「重置档案」，或「我的卡库」底部「重置档案」。

手动清理：

```js
localStorage.removeItem('wanshu:save:v1');
localStorage.removeItem('wanshu:save:backup');
localStorage.removeItem('wanshu:sfx:v1');
location.reload();
```

或在浏览器开发者工具中清除该站点的存储。

## 10. 开发建议

- 先改 `game` / `content`，再改 UI；
- 修改内容后运行 `npm test`，让 `validateContent` 提前暴露引用错误；
- 调整数值时优先修改 `types.ts` 的常量，避免在组件中散落魔法数；
- 修改存档字段时同步更新 `sanitizeSave` 与测试；
- 新增页面时同步更新 `Route` 类型、`ROUTES` 数组、`App` 渲染分支与 `BottomNav`（如需要）。
