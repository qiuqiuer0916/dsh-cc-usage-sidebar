# dsh-cc-usage-sidebar

在 DeepSeek Harness（DSH）侧边栏显示 **Command Code 订阅（GOAT）用量面板** 的插件：
账户剩余额度、计费周期统计、全部模型价格速查，一按即达。

> 仓库：[qiuqiuer0916/dsh-cc-usage-sidebar](https://github.com/qiuqiuer0916/dsh-cc-usage-sidebar)

> **兼容状态：** `v0.1.1` 已在 **DSH Desktop 2.0.4 / DSH packages 0.1.2-alpha.1** 上验证。DSH 仍处于会破坏插件接口的预发布阶段，升级 DSH 前请先查看[兼容矩阵与迁移说明](./docs/DSH-COMPATIBILITY.md)。

## 功能

- 侧边栏底部：`Command Code 用量` 按钮（图标 + 剩余 credits 徽标，悬停显示提示）
- 点击打开浮层面板：
  - **账户**：套餐名/状态、到期日、本月剩余 credits（进度条）、5 小时限额、每周限额（含重置倒计时）
  - **本计费周期**：请求数、成功率、输入/输出 token、消耗 credits、单请求均价
  - **模型参数**：全部 60+ 个模型的价格（输入/输出/缓存读，$/百万 token）、上下文窗口、GOAT 月度预算、最低套餐；支持搜索
- host 端额外扫描本地会话日志（`~/.dsh/sessions`），汇总 DSH 会话的实际模型用量
- host 端 60s 内存缓存，避免频繁请求上游

## 安装

### 方式一：从 GitHub Release 下载（推荐，无需 npm）

1. 到 [Releases](https://github.com/qiuqiuer0916/dsh-cc-usage-sidebar/releases) 下载 `dsh-cc-usage-sidebar-<版本>.tgz` 并解压（或 `git clone` 本仓库）
2. 把目录复制到 DSH 桌面版的插件目录：
   - Windows：`C:\Users\<你>\.dsh\profiles\desktop\node_modules\dsh-cc-usage-sidebar`
   - macOS / Linux：`~/.dsh/profiles/desktop/node_modules/dsh-cc-usage-sidebar`
   - （`dsh web` 用户把路径中的 `desktop` 换成 `web`）
3. 编辑同 profile 目录下的 `package.json`：
   - `dependencies` 加 `"dsh-cc-usage-sidebar": "*"`
   - `dsh.profile.bundles` 数组加 `"dsh-cc-usage-sidebar"`
4. **重启 DSH Desktop**（host 半区注册了路由，需要重启生效）。

### 方式二：DSH CLI（npm 包发布后可用）

```sh
dsh plugin --profile desktop add dsh-cc-usage-sidebar
```

## API Key

账户级用量数据来自 Command Code 官方 API（`api.commandcode.ai`）。key 按以下顺序读取：

1. 环境变量 `COMMANDCODE_API_KEY`
2. `~/.commandcode/auth.json`（Command Code CLI `login` 的产物）

未配置 key 时面板仍可打开：模型价格、本地会话用量等不依赖账户的数据正常显示。

## 接口

- `GET /api/cc-usage/data` → 聚合文档（`ok`, `user`, `plan`, `credits`, `usage`, `catalog[]`）

完整的 Host 路由、客户端服务、UI 插槽、外部 HTTP API 和环境变量契约见[接口说明](./docs/INTERFACES.md)。这些接口是下次 DSH 升级时的检查清单。

## 卸载

从 profile `package.json` 的 `dsh.profile.bundles` 数组删掉 `"dsh-cc-usage-sidebar"`（可再删 `dependencies` 条目与包目录），重启 DSH。

## 构建说明

本包为免构建产物（`lib/*.js` 直接手写）：

- `lib/index.js` — host 入口（ESM，`apply(ctx)`，挂载 webServer 路由）
- `lib/client.js` — 浏览器 bundle（CJS factory，`window.__ModuleLoader__.load` 包装，
  依赖 `react` / `react/jsx-runtime` / `@deepseek-ai/dsh-client-store` /
  `@deepseek-ai/dsh-client-ui-primitives`）
- `lib/data.js` — 定价与套餐快照（`scripts/gen-data.mjs` 可从官方页面重新生成）

提交或发布前运行：

```sh
npm test
```

它会检查浏览器模块、Host 路由、服务注入与 UI 插槽等关键契约，防止再次把旧的 `dsh-client-runtime/client` 路径带回发布包。

## License

[MIT](./LICENSE)
