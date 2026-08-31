// Generate lib/data.js for the usage plugin: pricing snapshot + plan tables.
import { readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// 1) Pricing snapshot extracted from commandcode.ai/docs/resources/pricing-limits (2026-08-30)
const pricing = JSON.parse(readFileSync(join(homedir(), 'AppData', 'Local', 'Temp', 'dsh-3Luf4K', 'pricing-models.json'), 'utf-8'))

// 2) Plan tables from the installed commandcode provider (authoritative snapshot)
const provider = await import(pathToFileURL('C:/Users/86158/.dsh/profiles/desktop/node_modules/@mars-sea/dsh-commandcode-provider/lib/index.js').href)
const KNOWN_PLANS = provider.KNOWN_PLANS
const PLANS = provider.KNOWN_SUBSCRIPTION_PLANS

const out = `// Generated 2026-08-30 from commandcode.ai official docs (pricing-limits, plans).
// Do not edit by hand; regenerate with scripts/gen-data.mjs.

export const PRICING_SNAPSHOT_DATE = '2026-08-30'

// Per-model list prices, USD per 1M tokens (input / output / cache-read),
// plus the plan's per-model USD budget. Snapshot of the official pricing page.
export const PRICING = ${JSON.stringify(pricing, null, 2)}

// Minimum subscription plan that includes each catalog model id
// (snapshot from dsh-commandcode-provider, synced from official plan pages).
export const KNOWN_PLANS = ${JSON.stringify(KNOWN_PLANS, null, 2)}

// Subscription planId -> display name + monthly credit total + tier weight.
export const KNOWN_SUBSCRIPTION_PLANS = ${JSON.stringify(PLANS, null, 2)}
`
const target = 'D:/yolo小论文修改/dsh-cc-usage-sidebar/lib/data.js'
writeFileSync(target, out)
console.log('wrote', target, out.length, 'bytes;', pricing.length, 'priced models;', Object.keys(KNOWN_PLANS).length, 'plan entries;', Object.keys(PLANS).length, 'subscription plans')
