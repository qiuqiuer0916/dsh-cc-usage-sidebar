var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
window.__ModuleLoader__.load({ id: "dsh-cc-usage-sidebar", factory: (require) => {
  var __client = (() => {
    var react = __toESM(require("react"));
    var reactJsxRuntime = __toESM(require("react/jsx-runtime"));
    var dshClientRuntimeClient = __toESM(require("@deepseek-ai/dsh-client-runtime/client"));
    var dshClientUiPrimitives = __toESM(require("@deepseek-ai/dsh-client-ui-primitives"));
    return { react, reactJsxRuntime, dshClientRuntimeClient, dshClientUiPrimitives };
  })();
  var { useEffect, useMemo, useState } = __client.react;
  var jsx = __client.reactJsxRuntime.jsx;
  var jsxs = __client.reactJsxRuntime.jsxs;
  var Fragment = __client.reactJsxRuntime.Fragment;
  var defineStore = __client.dshClientRuntimeClient.defineStore;
  var P = __client.dshClientUiPrimitives;

  var NS = "cc-usage";
  var zh = {
    tab: "Command Code 用量",
    title: "Command Code 用量",
    subtitle: "GOAT 订阅 · 账户用量与模型参数",
    loading: "正在读取用量…",
    noKey: "未找到 Command Code API key。请先登录 Command Code（cmd login）或设置 COMMANDCODE_API_KEY。",
    error: "读取用量失败",
    partial: "部分接口暂不可用（{n} 项），数据可能不完整。",
    account: "账户",
    plan: "套餐",
    statusActive: "订阅中",
    statusCancelled: "到期不续",
    expires: "到期",
    monthlyTotal: "每月额度",
    monthlyUsed: "本月已用",
    monthlyLeft: "本月剩余",
    fiveHour: "5 小时限额",
    weekly: "每周限额",
    resetsIn: "{t} 后重置",
    billingPeriod: "本计费周期",
    requests: "请求",
    successRate: "成功率",
    tokens: "Token 输入 / 输出",
    creditsSpent: "消耗 credits",
    avgPerRequest: "平均 / 请求",
    models: "模型参数",
    modelCount: "共 {n} 个模型 · {m} 个已定价 · {u} 个本机用过",
    search: "搜索模型…",
    colModel: "模型",
    colPrice: "输入 / 输出 / 缓存读",
    colContext: "上下文",
    colBudget: "GOAT 月度预算",
    colMinPlan: "最低套餐",
    colUsed: "本机请求",
    colTokens: "本机 Token 入 / 出",
    colCost: "估算花费",
    localNote: "“本机”列统计自 DSH 本地会话日志（{f} 个日志文件，所有 provider）；“估算花费”按官方列表价 × 本机 token 计算，仅供参考。",
    budgetNote: "预算 = 该模型在你的套餐内的月度美元额度；价格为官方定价页 2026-08-30 快照（$/百万 token）。",
    perMillion: "$/百万 token",
    unknown: "—",
    updated: "更新于 {t}",
    refresh: "刷新",
    close: "关闭",
    pricingSnapshot: "定价快照"
  };
  var en = {
    tab: "Command Code Usage",
    title: "Command Code Usage",
    subtitle: "GOAT subscription · account usage & model parameters",
    loading: "Loading usage…",
    noKey: "No Command Code API key found. Run `cmd login` or set COMMANDCODE_API_KEY first.",
    error: "Failed to load usage",
    partial: "Some endpoints unavailable ({n}); data may be incomplete.",
    account: "Account",
    plan: "Plan",
    statusActive: "Active",
    statusCancelled: "Cancels at period end",
    expires: "Expires",
    monthlyTotal: "Monthly total",
    monthlyUsed: "Used this month",
    monthlyLeft: "Remaining this month",
    fiveHour: "5-hour limit",
    weekly: "Weekly limit",
    resetsIn: "resets in {t}",
    billingPeriod: "This billing period",
    requests: "Requests",
    successRate: "Success rate",
    tokens: "Tokens in / out",
    creditsSpent: "Credits spent",
    avgPerRequest: "Avg / request",
    models: "Model parameters",
    modelCount: "{n} models · {m} priced · {u} used locally",
    search: "Search models…",
    colModel: "Model",
    colPrice: "In / Out / Cache read",
    colContext: "Context",
    colBudget: "GOAT monthly budget",
    colMinPlan: "Min plan",
    colUsed: "Local requests",
    colTokens: "Local tokens in / out",
    colCost: "Est. spend",
    localNote: "“Local” columns come from DSH session logs on this machine ({f} log files, all providers); “Est. spend” = list price × local tokens, for reference only.",
    budgetNote: "Budget = that model's monthly USD allowance on your plan; prices are an official snapshot from 2026-08-30 ($/M tokens).",
    perMillion: "$/M tokens",
    unknown: "—",
    updated: "Updated {t}",
    refresh: "Refresh",
    close: "Close",
    pricingSnapshot: "Pricing snapshot"
  };

  function formatCredits(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) return "—";
    return value.toFixed(value >= 100 ? 1 : 2);
  }
  function formatUsd(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) return "—";
    return `$${value.toFixed(2)}`;
  }
  function formatCount(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) return "—";
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(1)}k`;
    return String(Math.round(value));
  }
  function formatContext(value) {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return "—";
    if (value >= 1e6) return `${(value / 1e6).toFixed(value % 1e6 === 0 ? 0 : 2)}M`;
    return `${Math.round(value / 1e3)}k`;
  }
  function formatDuration(ms) {
    if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return "—";
    const h = Math.floor(ms / 36e5);
    const m = Math.floor((ms % 36e5) / 6e4);
    if (h > 0) return `${h}h ${m}m`;
    const s = Math.floor((ms % 6e4) / 1e3);
    return `${m}m ${s}s`;
  }
  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function formatTime(ts) {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return "—";
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  async function fetchData() {
    const response = await fetch("/api/cc-usage/data", { headers: { accept: "application/json" }, cache: "no-store" });
    const value = await response.json();
    if (!response.ok || !value || typeof value !== "object") {
      throw new Error(value && typeof value.message === "string" ? value.message : `HTTP ${response.status}`);
    }
    return value;
  }

  // The framework instantiates the store per slot entry via handle.create()
  // (root scope -> one shared instance for every entry using the handle), so
  // the fetch controller can only reach the live actions through the instance
  // the wrapper captures at create time.
  function createUsageStore() {
    let inFlight = false;
    const controller = {
      actionsRef: null,
      applyResult(payload) {
        if (this.actionsRef) this.actionsRef.patch(payload);
      },
      refresh: async function () {
        if (inFlight) return;
        inFlight = true;
        try {
          const data = await fetchData();
          if (data.ok) this.applyResult({ data, status: "ready", error: null });
          else this.applyResult({ data: null, status: "error", error: typeof data.message === "string" ? data.message : "unknown error" });
        } catch (err) {
          this.applyResult({ data: null, status: "error", error: err && err.message ? err.message : String(err) });
        } finally {
          inFlight = false;
        }
      }
    };
    const base = defineStore({
      init: () => ({ open: false, data: null, status: "idle", error: null }),
      actions: {
        open: (d) => {
          d.open = true;
          if (d.status !== "ready") {
            d.status = "loading";
            void controller.refresh();
          }
        },
        close: (d) => {
          d.open = false;
        },
        patch: (d, payload) => {
          Object.assign(d, payload);
        },
        refresh: () => {
          void controller.refresh();
        }
      }
    });
    return {
      spec: base.spec,
      create(scopeKey) {
        const instance = base.create(scopeKey);
        controller.actionsRef = instance.actions;
        return instance;
      }
    };
  }

  let cssInjected = false;
  function injectCss() {
    if (cssInjected || typeof document === "undefined") return;
    cssInjected = true;
    const style = document.createElement("style");
    style.dataset.plugin = "dsh-cc-usage-sidebar";
    style.textContent = [
      ".ccUsagePanel{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;background:rgba(8,9,12,.55);backdrop-filter:blur(2px);font-family:inherit;}",
      ".ccUsagePanelInner{width:min(880px,94vw);max-height:88vh;display:flex;flex-direction:column;background:var(--dsui-bg-1,#16181d);color:var(--dsui-text-1,#e8eaf0);border:1px solid var(--dsui-border-1,#2a2e37);border-radius:14px;box-shadow:0 24px 64px rgba(0,0,0,.5);overflow:hidden;}",
      ".ccUsagePanelHead{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--dsui-border-1,#2a2e37);}",
      ".ccUsagePanelHead h2{margin:0;font-size:15px;font-weight:600;}",
      ".ccUsagePanelHead .ccUsageSub{font-size:12px;color:var(--dsui-text-3,#9aa0ae);flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
      ".ccUsagePanelBody{overflow-y:auto;padding:16px 18px;display:flex;flex-direction:column;gap:16px;}",
      ".ccUsageGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;}",
      ".ccUsageCard{background:var(--dsui-bg-2,#1b1e24);border:1px solid var(--dsui-border-1,#2a2e37);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;}",
      ".ccUsageCardLabel{font-size:11px;color:var(--dsui-text-3,#9aa0ae);text-transform:uppercase;letter-spacing:.04em;}",
      ".ccUsageCardValue{font-size:18px;font-weight:600;font-variant-numeric:tabular-nums;}",
      ".ccUsageCardMeta{font-size:11px;color:var(--dsui-text-3,#9aa0ae);}",
      ".ccUsageBar{height:6px;border-radius:3px;background:var(--dsui-bg-3,#252932);overflow:hidden;}",
      ".ccUsageBarFill{height:100%;border-radius:3px;background:var(--dsui-accent,#7aa2ff);transition:width .3s ease;}",
      ".ccUsageBarFill.warn{background:var(--dsui-warn,#e0b15c);}",
      ".ccUsageBarFill.danger{background:var(--dsui-danger,#e06c75);}",
      ".ccUsageSection{display:flex;flex-direction:column;gap:8px;}",
      ".ccUsageSectionTitle{font-size:12px;font-weight:600;color:var(--dsui-text-2,#c4c9d4);text-transform:uppercase;letter-spacing:.05em;margin:0;display:flex;align-items:baseline;gap:10px;}",
      ".ccUsageSearch{width:100%;box-sizing:border-box;background:var(--dsui-bg-2,#1b1e24);border:1px solid var(--dsui-border-1,#2a2e37);border-radius:8px;padding:7px 10px;font-size:13px;color:inherit;}",
      ".ccUsageTableWrap{overflow-y:auto;max-height:46vh;border-radius:8px;border:1px solid var(--dsui-border-2,rgba(42,46,55,.5));}",
      ".ccUsageTable{width:100%;border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums;}",
      ".ccUsageTable th{position:sticky;top:0;text-align:left;font-size:11px;color:var(--dsui-text-3,#9aa0ae);font-weight:600;text-transform:uppercase;letter-spacing:.04em;padding:6px 8px;border-bottom:1px solid var(--dsui-border-1,#2a2e37);background:var(--dsui-bg-1,#16181d);z-index:1;}",
      ".ccUsageTable td{padding:6px 8px;border-bottom:1px solid var(--dsui-border-2,rgba(42,46,55,.5));white-space:nowrap;}",
      ".ccUsageTable th.num{text-align:right;}",
      ".ccUsageTable td.num{text-align:right;}",
      ".ccUsageTable td.cost{color:var(--dsui-accent,#7aa2ff);font-weight:500;}",
      ".ccUsageTable td.price{color:var(--dsui-text-2,#c4c9d4);}",
      ".ccUsageModelName{font-weight:500;color:var(--dsui-text-1,#e8eaf0);}",
      ".ccUsageModelId{color:var(--dsui-text-3,#9aa0ae);font-size:11px;}",
      ".ccUsagePill{display:inline-block;padding:1px 8px;border-radius:999px;font-size:11px;background:var(--dsui-bg-3,#252932);color:var(--dsui-text-2,#c4c9d4);border:1px solid var(--dsui-border-1,#2a2e37);}",
      ".ccUsagePill.ok{color:var(--dsui-accent,#7aa2ff);}",
      ".ccUsageNote{font-size:11px;color:var(--dsui-text-3,#9aa0ae);line-height:1.5;margin:0;}",
      ".ccUsageError{background:rgba(224,108,117,.1);border:1px solid rgba(224,108,117,.35);color:var(--dsui-danger,#e06c75);border-radius:8px;padding:10px 12px;font-size:12.5px;}",
      ".ccUsageLoading{display:flex;align-items:center;justify-content:center;gap:10px;padding:40px;color:var(--dsui-text-3,#9aa0ae);font-size:13px;}",
      ".ccUsageFoot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 18px;border-top:1px solid var(--dsui-border-1,#2a2e37);font-size:11px;color:var(--dsui-text-3,#9aa0ae);}",
      ".ccUsageIconBtn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:7px;border:none;background:transparent;color:var(--dsui-text-3,#9aa0ae);cursor:pointer;transition:background .12s ease,color .12s ease;}",
      ".ccUsageIconBtn:hover{background:var(--dsui-bg-3,#252932);color:var(--dsui-text-1,#e8eaf0);}",
      ".ccUsageBadge{font-size:10px;margin-left:6px;font-variant-numeric:tabular-nums;color:var(--dsui-text-3,#9aa0ae);}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function UsageBar(props) {
    const used = props.used, cap = props.cap;
    const pct = cap > 0 ? Math.min(100, Math.max(0, (used / cap) * 100)) : 0;
    const cls = pct >= 90 ? "ccUsageBarFill danger" : pct >= 70 ? "ccUsageBarFill warn" : "ccUsageBarFill";
    return jsx("div", {
      className: "ccUsageBar",
      children: jsx("div", { className: cls, style: { width: `${pct}%` } })
    });
  }

  function Card(props) {
    return jsxs("div", {
      className: "ccUsageCard",
      children: [
        jsx("span", { className: "ccUsageCardLabel", children: props.label }),
        jsx("span", { className: "ccUsageCardValue", children: props.value }),
        props.bar ?? null,
        props.meta ? jsx("span", { className: "ccUsageCardMeta", children: props.meta }) : null
      ]
    });
  }

  function CcUsageLauncher(props) {
    const wide = props.wide;
    const useStore = props.useStore;
    const actions = props.actions;
    const t = props.t;
    const data = useStore((s) => s.data);
    const remaining = data && data.ok ? data.credits?.monthlyCredits : null;
    const total = data && data.ok ? data.plan?.planMonthlyCredits : null;
    const badge = remaining !== null && total ? `${formatCredits(remaining)}/${total}` : null;
    return jsx(P.Tooltip, {
      label: t("tab"),
      delayMs: 500,
      disabled: wide,
      children: jsxs(P.Button, {
        variant: "ghost",
        "aria-label": t("tab"),
        "aria-haspopup": "dialog",
        icon: jsx(P.IconDataOutline16, { size: wide ? 16 : 18 }),
        onClick: () => actions.open(),
        children: badge ? jsx("span", { className: "ccUsageBadge", children: badge }) : null
      })
    });
  }

  function CcUsagePanel(props) {
    const useStore = props.useStore;
    const actions = props.actions;
    const t = props.t;
    const open = useStore((s) => s.open);
    const data = useStore((s) => s.data);
    const status = useStore((s) => s.status);
    const error = useStore((s) => s.error);
    const [query, setQuery] = useState("");

    useEffect(() => {
      if (!open) return;
      const onKey = (e) => {
        if (e.key === "Escape") actions.close();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    if (!open) return null;

    const d = data && data.ok ? data : null;
    const catalog = d ? d.catalog : [];
    const pricedCount = catalog.filter((m) => m.pricing).length;
    const usedCount = catalog.filter((m) => m.local).length;
    const q = query.trim().toLowerCase();
    const models = (q
      ? catalog.filter((m) => m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q))
      : catalog
    ).slice(0, 300);
    const now = Date.now();
    const monthlyTotal = d ? d.plan?.planMonthlyCredits ?? 0 : 0;
    const monthlyLeft = d ? d.credits?.monthlyCredits ?? 0 : 0;
    const monthlyUsed = Math.max(0, monthlyTotal - monthlyLeft);

    return jsx("div", {
      className: "ccUsagePanel",
      onMouseDown: (e) => {
        if (e.target === e.currentTarget) actions.close();
      },
      children: jsxs("div", {
        className: "ccUsagePanelInner",
        role: "dialog",
        "aria-modal": "true",
        children: [
          jsxs("div", {
            className: "ccUsagePanelHead",
            children: [
              jsx("h2", { children: t("title") }),
              jsx("span", { className: "ccUsageSub", children: t("subtitle") }),
              jsx("button", {
                type: "button",
                className: "ccUsageIconBtn",
                onClick: () => actions.refresh(),
                title: t("refresh"),
                children: jsx(P.IconRefreshOutline16, { size: 15 })
              }),
              jsx("button", {
                type: "button",
                className: "ccUsageIconBtn",
                onClick: () => actions.close(),
                title: t("close"),
                children: jsx(P.IconCloseOutline16, { size: 15 })
              })
            ]
          }),
          jsxs("div", {
            className: "ccUsagePanelBody",
            children: [
              !d && status === "error"
                ? jsxs("div", { className: "ccUsageError", children: [t("error"), " — ", error || ""] })
                : null,
              !d && status !== "error"
                ? jsxs("div", {
                    className: "ccUsageLoading",
                    children: [jsx(P.IconLoadingOutline16, { size: 16 }), t("loading")]
                  })
                : null,
              d
                ? jsxs(Fragment, {
                    children: [
                      d.failures ? jsx("p", { className: "ccUsageNote", children: t("partial", { n: d.failures.length }) }) : null,
                      jsxs("section", {
                        className: "ccUsageSection",
                        children: [
                          jsx("h3", { className: "ccUsageSectionTitle", children: t("account") }),
                          jsxs("div", {
                            className: "ccUsageGrid",
                            children: [
                              jsxs("div", {
                                className: "ccUsageCard",
                                children: [
                                  jsx("span", { className: "ccUsageCardLabel", children: t("plan") }),
                                  jsxs("span", {
                                    className: "ccUsageCardValue",
                                    children: [
                                      d.plan?.name || d.plan?.planId || t("unknown"),
                                      " ",
                                      jsx("span", {
                                        className: "ccUsagePill ok",
                                        style: { verticalAlign: 1 },
                                        children: d.plan?.cancelAtPeriodEnd ? t("statusCancelled") : t("statusActive")
                                      })
                                    ]
                                  }),
                                  jsx("span", {
                                    className: "ccUsageCardMeta",
                                    children: `${t("expires")} ${formatDate(d.plan?.periodEnd)} · ${d.user?.name || d.user?.email || ""}`
                                  })
                                ]
                              }),
                              jsx(Card, {
                                label: t("monthlyLeft"),
                                value: `${formatCredits(monthlyLeft)} cr`,
                                bar: jsx(UsageBar, { used: monthlyUsed, cap: monthlyTotal }),
                                meta: `${t("monthlyTotal")} ${formatCredits(monthlyTotal)} · ${t("monthlyUsed")} ${formatCredits(monthlyUsed)}`
                              }),
                              jsx(Card, {
                                label: t("fiveHour"),
                                value: `${formatCredits(d.credits?.fiveHour?.used ?? 0)} / ${formatCredits(d.credits?.fiveHour?.cap ?? 0)}`,
                                bar: jsx(UsageBar, { used: d.credits?.fiveHour?.used ?? 0, cap: d.credits?.fiveHour?.cap ?? 0 }),
                                meta: t("resetsIn", { t: formatDuration((d.credits?.fiveHour?.resetAt ?? 0) - now) })
                              }),
                              jsx(Card, {
                                label: t("weekly"),
                                value: `${formatCredits(d.credits?.weekly?.used ?? 0)} / ${formatCredits(d.credits?.weekly?.cap ?? 0)}`,
                                bar: jsx(UsageBar, { used: d.credits?.weekly?.used ?? 0, cap: d.credits?.weekly?.cap ?? 0 }),
                                meta: t("resetsIn", { t: formatDuration((d.credits?.weekly?.resetAt ?? 0) - now) })
                              })
                            ]
                          })
                        ]
                      }),
                      jsxs("section", {
                        className: "ccUsageSection",
                        children: [
                          jsx("h3", { className: "ccUsageSectionTitle", children: t("billingPeriod") }),
                          jsxs("div", {
                            className: "ccUsageGrid",
                            children: [
                              jsx(Card, { label: t("requests"), value: formatCount(d.usage?.requests ?? 0) }),
                              jsx(Card, { label: t("successRate"), value: `${(d.usage?.successRate ?? 0).toFixed(1)}%` }),
                              jsx(Card, {
                                label: t("tokens"),
                                value: `${formatCount(d.usage?.tokensIn ?? 0)} / ${formatCount(d.usage?.tokensOut ?? 0)}`
                              }),
                              jsx(Card, {
                                label: t("creditsSpent"),
                                value: `${formatCredits(d.usage?.costCredits ?? 0)} cr`,
                                meta: `${t("avgPerRequest")} ${formatCredits(d.usage?.averageCost ?? 0)}`
                              })
                            ]
                          })
                        ]
                      }),
                      jsxs("section", {
                        className: "ccUsageSection",
                        children: [
                          jsxs("h3", {
                            className: "ccUsageSectionTitle",
                            children: [
                              t("models"),
                              jsx("span", {
                                className: "ccUsageNote",
                                style: { textTransform: "none", letterSpacing: 0 },
                                children: t("modelCount", { n: catalog.length, m: pricedCount, u: usedCount })
                              })
                            ]
                          }),
                          jsx("input", {
                            type: "search",
                            className: "ccUsageSearch",
                            placeholder: t("search"),
                            value: query,
                            onChange: (e) => setQuery(e.target.value)
                          }),
                          models.length === 0
                            ? jsx("p", { className: "ccUsageNote", children: t("unknown") })
                            : jsxs("div", {
                                className: "ccUsageTableWrap",
                                children: [
                                  jsx("table", {
                                    className: "ccUsageTable",
                                    children: [
                                      jsxs("thead", {
                                        children: [
                                          jsxs("tr", {
                                            children: [
                                              jsx("th", { children: t("colModel") }),
                                              jsx("th", { className: "num", children: `${t("colPrice")} · ${t("perMillion")}` }),
                                              jsx("th", { className: "num", children: t("colContext") }),
                                              jsx("th", { className: "num", children: t("colBudget") }),
                                              jsx("th", { children: t("colMinPlan") }),
                                              jsx("th", { className: "num", children: t("colUsed") }),
                                              jsx("th", { className: "num", children: t("colTokens") }),
                                              jsx("th", { className: "num", children: t("colCost") })
                                            ]
                                          })
                                        ]
                                      }),
                                      jsx("tbody", {
                                        children: models.map((m) =>
                                          jsxs(
                                            "tr",
                                            {
                                              children: [
                                                jsxs("td", {
                                                  children: [
                                                    jsx("div", { className: "ccUsageModelName", children: m.name }),
                                                    jsx("div", { className: "ccUsageModelId", children: m.id })
                                                  ]
                                                }),
                                                jsx("td", {
                                                  className: "num price",
                                                  children: m.pricing
                                                    ? `${formatUsd(m.pricing.input)} / ${formatUsd(m.pricing.output)} / ${m.pricing.cacheRead != null ? formatUsd(m.pricing.cacheRead) : t("unknown")}`
                                                    : t("unknown")
                                                }),
                                                jsx("td", { className: "num", children: formatContext(m.contextWindow) }),
                                                jsx("td", {
                                                  className: "num",
                                                  children: m.pricing?.budgetUsd?.goat != null ? formatUsd(m.pricing.budgetUsd.goat) : t("unknown")
                                                }),
                                                jsx("td", {
                                                  children: jsx("span", { className: "ccUsagePill", children: m.minPlan ?? t("unknown") })
                                                }),
                                                jsx("td", {
                                                  className: "num",
                                                  children: m.local ? formatCount(m.local.requests) : t("unknown")
                                                }),
                                                jsx("td", {
                                                  className: "num",
                                                  children: m.local ? `${formatCount(m.local.tokensIn)} / ${formatCount(m.local.tokensOut)}` : t("unknown")
                                                }),
                                                jsx("td", {
                                                  className: "num cost",
                                                  children: m.local && m.local.estimatedUsd != null ? formatUsd(m.local.estimatedUsd) : t("unknown")
                                                })
                                              ]
                                            },
                                            m.id
                                          )
                                        )
                                      })
                                    ]
                                  }),
                                  jsx("p", { className: "ccUsageNote", style: { padding: "8px 10px 0" }, children: t("localNote", { f: d.local?.files ?? 0 }) }),
                                  jsx("p", { className: "ccUsageNote", style: { padding: "4px 10px 8px" }, children: t("budgetNote") })
                                ]
                              })
                        ]
                      })
                    ]
                  })
                : null
            ]
          }),
          jsxs("div", {
            className: "ccUsageFoot",
            children: [
              jsx("span", { children: d ? t("updated", { t: formatTime(d.generatedAt) }) : "" }),
              jsx("span", { children: `${t("pricingSnapshot")} ${d?.pricingSnapshotDate ?? ""}` })
            ]
          })
        ]
      })
    });
  }

  function apply(ctx) {
    const usageStore = createUsageStore();
    const readLocale = () => ctx.locale.getLocale().active;

    ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-cc-usage-sidebar: dictionaries");
    ctx.effect(() => injectCss(), "dsh-cc-usage-sidebar: styles");

    ctx.slots.inject("sidebar.footer.action", () =>
      ctx.slots.register(
        {
          name: "sidebar.footer.action",
          id: "cc-usage",
          order: 20,
          label: () => ctx.locale.bind(NS)("tab"),
          locale: NS,
          store: usageStore
        },
        CcUsageLauncher
      )
    );

    ctx.slots.inject("shell.overlay", () =>
      ctx.slots.register(
        {
          name: "shell.overlay",
          id: "cc-usage",
          order: 20,
          label: () => ctx.locale.bind(NS)("title"),
          locale: NS,
          store: usageStore,
          inject: () => ({ readLocale })
        },
        CcUsagePanel
      )
    );
  }
  var usageStoreRef = { current: null };

  var inject = ["slots", "locale"];

  return { apply, inject };
} });
