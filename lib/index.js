/**
 * dsh-cc-usage-sidebar — host half.
 *
 * Mounts a single read-only HTTP route `/api/cc-usage/data` that aggregates,
 * server-side (the API key never reaches the browser):
 *   - Command Code account identity + plan (whoami / billing/subscriptions)
 *   - usage windows + monthly remaining credits (billing/credits)
 *   - billing-period usage summary (usage/summary)
 *   - the live model catalog (provider/v1/models)
 *   - local pricing + plan snapshots (lib/data.js, from the official docs)
 *
 * into one JSON document for the sidebar usage panel. The key is read from
 * `~/.commandcode/auth.json` (the `cmd login` / in-app login artifact) or the
 * `COMMANDCODE_API_KEY` env var; there is no on-disk cache of the API facts,
 * but a short in-memory TTL keeps the panel from hammering the API.
 *
 * This file is the loader's host entry (the package `main`). It must run on
 * Node 22+ with no build step and no runtime dependencies.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { zstdDecompressSync } from 'node:zlib'
import { PRICING, KNOWN_PLANS, KNOWN_SUBSCRIPTION_PLANS, PRICING_SNAPSHOT_DATE } from './data.js'

export const name = 'cc-usage-sidebar'

const DEFAULT_API_BASE = 'https://api.commandcode.ai'
const MEMORY_TTL_MS = 60_000
/** Session logs larger than this are skipped (a stuck runaway log would stall the panel). */
const MAX_LOG_BYTES = 64 * 1024 * 1024
const ZSTD_MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd])

/**
 * Decode one (possibly multi-frame) zstd log file to its JSONL text.
 * Node 24's zstdDecompressSync silently decodes only the FIRST frame of a
 * concatenated container (no error), so we always scan frame magic offsets
 * (0x28B52FFD) and decode each frame individually — matching how DSH's own
 * persistence backend lays logs out (one header frame + event-batch frames).
 */
function decodeLog(raw) {
  const offs = []
  let i = 0
  while (i + 4 <= raw.length) {
    if (raw.subarray(i, i + 4).equals(ZSTD_MAGIC)) offs.push(i)
    i++
  }
  const parts = []
  for (let k = 0; k < offs.length; k++) {
    const end = k + 1 < offs.length ? offs[k + 1] : raw.length
    try {
      parts.push(zstdDecompressSync(raw.subarray(offs[k], end)).toString('utf-8'))
    } catch {
      /* skip corrupt frame */
    }
  }
  return parts.join('\n')
}

/**
 * Scan the DSH session log tree ($DSH_HOME/sessions/<project>/<session>/
 * *.jsonl.zstd) and aggregate per-model usage from `assistant/message`
 * events: model id comes from data.message.source.model, token counts from
 * data.usage (inputTokens / outputTokens / cacheReadTokens / reasoningTokens).
 * Covers every model used in DSH sessions (any provider), not just
 * Command Code.
 */
export function scanLocalUsage(sessionsRoot) {
  const byModel = new Map()
  const bump = (model) => byModel.get(model) ?? byModel.set(model, { requests: 0, tokensIn: 0, tokensOut: 0, cacheIn: 0 }).get(model)
  let files = 0
  try {
    for (const project of readdirSync(sessionsRoot, { withFileTypes: true })) {
      if (!project.isDirectory()) continue
      const pdir = join(sessionsRoot, project.name)
      for (const sess of readdirSync(pdir, { withFileTypes: true })) {
        if (!sess.isDirectory()) continue
        const sdir = join(pdir, sess.name)
        for (const file of readdirSync(sdir, { withFileTypes: true })) {
          if (!file.isFile() || !(file.name.endsWith('.zstd') || file.name.endsWith('.jsonl'))) continue
          try {
            if (statSync(join(sdir, file.name)).size > MAX_LOG_BYTES) continue
          } catch {
            continue
          }
          files++
          const raw = readFileSync(join(sdir, file.name))
          const text = file.name.endsWith('.zstd') ? decodeLog(raw) : raw.toString('utf-8')
          for (const line of text.split('\n')) {
            if (line.indexOf('"assistant/message"') === -1) continue
            let p
            try {
              p = JSON.parse(line)
            } catch {
              continue
            }
            if (p?.type !== 'assistant/message') continue
            const model = str(p.data?.message?.source?.model)
            if (!model) continue
            const r = bump(model)
            r.requests++
            const u = rec(p.data?.usage)
            if (u) {
              r.tokensIn += num(u.inputTokens)
              r.tokensOut += num(u.outputTokens)
              r.cacheIn += num(u.cacheReadTokens) ?? num(u.cacheReadInputTokens)
            }
          }
        }
      }
    }
  } catch {
    /* missing root: no local usage */
  }
  return { files, byModel }
}

/** Read a usable API key from the environment, else the CLI auth file. */
function resolveApiKey() {
  const env = process.env.COMMANDCODE_API_KEY
  if (env && env.trim() !== '') return env.trim()
  const authPath = join(homedir(), '.commandcode', 'auth.json')
  try {
    if (!existsSync(authPath)) return undefined
    const parsed = JSON.parse(readFileSync(authPath, 'utf-8'))
    if (parsed && typeof parsed === 'object') {
      const key = parsed.apiKey ?? parsed.commandcode
      if (typeof key === 'string' && key.length > 0) return key
      const nested = parsed.commandcode ?? parsed['command-code']
      if (nested && typeof nested === 'object') {
        const k = nested.key ?? nested.access
        if (typeof k === 'string' && k.length > 0) return k
      }
    }
  } catch {
    // Malformed auth file: treat as unconfigured.
  }
  return undefined
}

function num(value, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}
function str(value) {
  return typeof value === 'string' ? value : undefined
}
function rec(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : undefined
}

async function getJson(base, path, key, timeoutMs = 20_000) {
  const response = await fetch(base + path, {
    headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok) {
    const error = new Error(`Command Code ${path} -> ${response.status}`)
    error.status = response.status
    throw error
  }
  return (await response.json()) ?? undefined
}

/** Aggregate the API facts + local snapshots into the panel's document. */
async function buildDocument(apiBase) {
  const key = resolveApiKey()
  if (key === undefined) {
    return { ok: false, reason: 'no-key', message: 'No Command Code API key found (run `cmd login` or set COMMANDCODE_API_KEY).' }
  }

  const failures = []
  async function safe(label, promise) {
    try {
      return [await promise, undefined]
    } catch (error) {
      failures.push({ label, message: error?.message ?? String(error) })
      return [undefined, label]
    }
  }

  const [[whoami], [creditsData0], [subscription], [summary], [models]] = await Promise.all([
    safe('whoami', getJson(apiBase, '/alpha/whoami', key)),
    safe('credits', getJson(apiBase, '/alpha/billing/credits', key)),
    safe('subscriptions', getJson(apiBase, '/alpha/billing/subscriptions', key)),
    safe('usageSummary', getJson(apiBase, '/alpha/usage/summary', key)),
    safe('models', getJson(apiBase, '/provider/v1/models', key)),
  ])

  // --- Plan + billing period (subscriptions) ---
  const subData = rec(subscription?.data)
  const planId = str(subData?.planId) ?? str(rec(creditsData0)?.credits?.planId)
  const planInfo = planId !== undefined ? KNOWN_SUBSCRIPTION_PLANS[planId] : undefined
  const plan = {
    planId: planId ?? '',
    name: planInfo?.name ?? planId ?? '',
    status: str(subData?.status) ?? '',
    planMonthlyCredits: planInfo?.monthlyCredits ?? null,
    periodStart: str(subData?.currentPeriodStart) ?? '',
    periodEnd: str(subData?.currentPeriodEnd) ?? '',
    cancelAtPeriodEnd: subData?.cancelAtPeriodEnd === true,
  }

  // --- Usage windows + monthly remaining (credits) ---
  const creditsData = rec(creditsData0?.credits)
  const windowLimits = rec(creditsData0?.windowLimits)
  const fiveHour = rec(windowLimits?.fiveHour)
  const weekly = rec(windowLimits?.weekly)
  const credits = {
    monthlyCredits: num(creditsData?.monthlyCredits),
    purchasedCredits: num(creditsData?.purchasedCredits),
    freeCredits: num(creditsData?.freeCredits),
    fiveHour: {
      used: num(fiveHour?.used),
      cap: num(fiveHour?.cap),
      exceeded: fiveHour?.exceeded === true,
      resetAt: num(fiveHour?.resetAt),
    },
    weekly: {
      used: num(weekly?.used),
      cap: num(weekly?.cap),
      exceeded: weekly?.exceeded === true,
      resetAt: num(weekly?.resetAt),
    },
  }

  // --- Billing-period usage summary ---
  const usage = {
    requests: num(summary?.totalCount),
    costCredits: num(summary?.totalCredits),
    totalCost: num(summary?.totalCost),
    tokensIn: num(summary?.totalTokensIn),
    tokensOut: num(summary?.totalTokensOut),
    tokens: num(summary?.totalTokens),
    successRate: num(summary?.successRate),
    averageCost: num(summary?.averageCost),
  }

  // --- Model catalog + local pricing/plan merge ---
  // The live catalog uses provider-prefixed ids (e.g. `Qwen/Qwen3.8-Max`,
  // `zai-org/GLM-5.2`) while the official pricing table uses bare lowercase
  // ids (`qwen-3.8-max`, `glm-5.2`). Match on the normalized suffix
  // (lowercase, no separators, after the last `/`); fall back to the longest
  // normalized prefix (handles dated variants like `claude-haiku-4-5-20251001`).
  const rawModels = Array.isArray(models?.data) ? models.data : []
  const normKey = (id) => id.split('/').pop().toLowerCase().replace(/[-_]/g, '')
  const pricingByNorm = new Map(PRICING.map((m) => [normKey(m.id), m]))
  const matchPricing = (catalogId) => {
    const key = normKey(catalogId)
    const exact = pricingByNorm.get(key)
    if (exact) return exact
    let best = null
    for (const [k, row] of pricingByNorm) {
      if (key.startsWith(k) && (best === null || k.length > best.length)) best = { length: k.length, row }
    }
    return best ? best.row : null
  }
  // --- Local DSH session-log usage, keyed by normalized model id ---
  // The provider's `source.model` uses the raw model string; the catalog may
  // carry a provider-prefixed id, so we match on the normalized suffix.
  const local = scanLocalUsage(join(homedir(), '.dsh', 'sessions'))
  const localByNorm = new Map()
  for (const [modelId, stats] of local.byModel) {
    localByNorm.set(normKey(modelId), { modelId, ...stats })
  }
  const attachLocal = (model, catalogId) => {
    const hit = localByNorm.get(normKey(catalogId))
    if (!hit) return
    const estimatedUsd =
      model.pricing != null
        ? num(model.pricing.input) * (hit.tokensIn / 1e6) +
          num(model.pricing.output) * (hit.tokensOut / 1e6) +
          num(model.pricing.cacheRead) * (hit.cacheIn / 1e6)
        : null
    model.local = {
      requests: hit.requests,
      tokensIn: hit.tokensIn,
      tokensOut: hit.tokensOut,
      cacheIn: hit.cacheIn,
      estimatedUsd: estimatedUsd != null ? estimatedUsd : null,
      modelId: hit.modelId,
    }
  }

  const catalog = rawModels
    .map((entry) => {
      const id = str(entry?.id)
      const model = {
        id,
        name: str(entry?.name) ?? id ?? '',
        contextWindow: num(entry?.context_length),
        pricing: null,
        minPlan: KNOWN_PLANS[id] ?? null,
        local: null,
      }
      if (id !== undefined) {
        const price = matchPricing(id)
        if (price) {
          model.pricing = {
            input: price.inputCost,
            output: price.outputCost,
            cacheRead: price.cacheReadCost ?? null,
            budgetUsd: price.planBudgetUsd ?? null,
            provider: price.provider ?? null,
          }
        }
        attachLocal(model, id)
      }
      return model
    })
    .filter((m) => m.id !== undefined)

  // Local usage for models not in the live catalog (e.g. deepseek-official
  // models, or ones retired from the catalog) still deserves a row.
  const catalogNorms = new Set(catalog.map((m) => normKey(m.id)))
  for (const [modelId, stats] of local.byModel) {
    if (catalogNorms.has(normKey(modelId))) continue
    const price = matchPricing(modelId)
    const estimatedUsd =
      price != null
        ? num(price.inputCost) * (stats.tokensIn / 1e6) +
          num(price.outputCost) * (stats.tokensOut / 1e6) +
          num(price.cacheReadCost) * (stats.cacheIn / 1e6)
        : null
    catalog.push({
      id: modelId,
      name: modelId,
      contextWindow: 0,
      pricing: price
        ? {
            input: price.inputCost,
            output: price.outputCost,
            cacheRead: price.cacheReadCost ?? null,
            budgetUsd: price.planBudgetUsd ?? null,
            provider: price.provider ?? null,
          }
        : null,
      minPlan: KNOWN_PLANS[modelId] ?? null,
      local: {
        requests: stats.requests,
        tokensIn: stats.tokensIn,
        tokensOut: stats.tokensOut,
        cacheIn: stats.cacheIn,
        estimatedUsd,
        modelId,
      },
    })
  }

  // Sort: used (has local) first, then priced, then context desc, then name.
  catalog.sort((a, b) => {
    const la = a.local ? 1 : 0
    const lb = b.local ? 1 : 0
    if (la !== lb) return lb - la
    const pa = a.pricing ? 1 : 0
    const pb = b.pricing ? 1 : 0
    if (pa !== pb) return pb - pa
    if (b.contextWindow !== a.contextWindow) return b.contextWindow - a.contextWindow
    return a.name.localeCompare(b.name)
  })

  return {
    ok: true,
    generatedAt: Date.now(),
    user: {
      id: str(whoami?.user?.id) ?? '',
      name: str(whoami?.user?.userName) ?? str(whoami?.user?.name) ?? '',
      email: str(whoami?.user?.email) ?? '',
    },
    plan,
    credits,
    usage,
    catalog,
    local: {
      files: local.files,
      requests: catalog.reduce((sum, m) => sum + (m.local?.requests ?? 0), 0),
      models: catalog.filter((m) => m.local).length,
    },
    pricingSnapshotDate: PRICING_SNAPSHOT_DATE,
    failures: failures.length ? failures : undefined,
  }
}

let cache = { at: 0, value: null }

/** Register the route against the host's webServer service. */
export function apply(ctx) {
  ctx.inject(['webServer'], (hostCtx) => {
    const webServer = hostCtx.webServer
    const dispose = webServer.register({
      kind: 'exact',
      path: '/api/cc-usage/data',
      async handler(_request, response) {
        try {
          const now = Date.now()
          const fresh = cache.value !== null && now - cache.at < MEMORY_TTL_MS
          const value = fresh ? cache.value : await buildDocument(DEFAULT_API_BASE)
          if (!fresh) {
            cache = { at: now, value }
          }
          response.writeHead(200, {
            'cache-control': 'no-store',
            'content-type': 'application/json; charset=utf-8',
          })
          response.end(JSON.stringify(value))
        } catch (error) {
          response.writeHead(500, {
            'cache-control': 'no-store',
            'content-type': 'application/json; charset=utf-8',
          })
          response.end(JSON.stringify({ ok: false, reason: 'error', message: error?.message ?? String(error) }))
        }
      },
    })
    hostCtx.effect(() => () => {
      dispose()
    }, 'cc-usage-sidebar: data route')
  })
}
