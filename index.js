import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Service } from '@deepseek-ai/cordis'
import { bindTypertRemote, RemoteError } from '@deepseek-ai/dsh-typert-protocol'
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import {
  DEFAULT_STYLE_ID,
  STYLE_IDS,
  isDshResetRequest,
  normalizeStyleId,
  renderStyleReminder,
  renderStylePrompt,
} from './styles.js'

const SERVICE_KEY = 'dshStyleSwitch'
const REMOTE_MARKER = '@deepseek-ai/dsh-typert-protocol/remote-methods'
const MUTATING_ENDPOINTS = new Set(['set'])

function resolveDataDir() {
  try {
    return path.join(resolveDshHome(), 'dsh-style-switch')
  } catch {
    const home = process.env.DSH_HOME?.trim() || path.join(os.homedir(), '.dsh')
    return path.join(home, 'dsh-style-switch')
  }
}

function emptySettings() {
  return { version: 1, default: DEFAULT_STYLE_ID, sessions: Object.create(null) }
}

function normalizeSettings(raw) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const sessions = Object.create(null)
  const rawSessions = input.sessions && typeof input.sessions === 'object' ? input.sessions : {}
  for (const [sessionId, style] of Object.entries(rawSessions)) {
    const normalized = normalizeStyleId(style)
    if (sessionId && normalized) sessions[sessionId] = normalized
  }
  return {
    version: 1,
    default: normalizeStyleId(input.default) ?? DEFAULT_STYLE_ID,
    sessions,
  }
}

class StyleSettingsStore {
  constructor(dataDir) {
    this.filePath = path.join(dataDir, 'settings.json')
    this.settings = null
    this.storageError = null
  }

  load() {
    if (this.settings !== null) return this.settings
    const fallback = emptySettings()
    let text
    try {
      text = fs.readFileSync(this.filePath, 'utf8')
    } catch (error) {
      if (error?.code !== 'ENOENT') this.storageError = error
      this.settings = fallback
      return this.settings
    }
    try {
      this.settings = normalizeSettings(JSON.parse(text))
      return this.settings
    } catch {
      // Keep a recoverable copy before allowing the next save to replace a corrupt file.
      try {
        fs.copyFileSync(this.filePath, `${this.filePath}.corrupt-${Date.now()}`)
      } catch (error) {
        this.storageError = error
      }
      this.settings = fallback
      return this.settings
    }
  }

  get(sessionId) {
    const settings = this.load()
    if (typeof sessionId !== 'string' || sessionId.length === 0 || sessionId.length > 256) return settings.default
    return Object.prototype.hasOwnProperty.call(settings.sessions, sessionId)
      ? settings.sessions[sessionId]
      : settings.default
  }

  set(sessionId, styleId) {
    if (typeof sessionId !== 'string' || sessionId.length === 0 || sessionId.length > 256) {
      throw new RemoteError(
        'styleSwitch/invalid',
        'A non-empty sessionId is required to change the speaking style.',
        { sessionId: String(sessionId).slice(0, 64) },
      )
    }
    if (this.storageError) {
      throw new RemoteError(
        'styleSwitch/error',
        'The speaking-style settings file is unreadable. Fix its permissions or remove it before switching.',
        { path: this.filePath },
        { cause: this.storageError },
      )
    }
    const style = normalizeStyleId(styleId)
    if (!style) {
      throw new RemoteError(
        'styleSwitch/invalid',
        `Unknown style "${String(styleId)}". Expected one of: ${STYLE_IDS.join(', ')}.`,
        { style: String(styleId) },
      )
    }
    const settings = this.load()
    const candidate = {
      version: 1,
      default: settings.default,
      sessions: Object.assign(Object.create(null), settings.sessions, { [sessionId]: style }),
    }
    this.persist(candidate)
    this.settings = candidate
    return style
  }

  persist(settings) {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true })
    const text = `${JSON.stringify(settings, null, 2)}\n`
    const tmp = `${this.filePath}.tmp-${process.pid}-${Date.now()}`
    try {
      fs.writeFileSync(tmp, text, 'utf8')
      fs.renameSync(tmp, this.filePath)
    } finally {
      try {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp)
      } catch {
        // Best-effort cleanup only.
      }
    }
  }
}

class StyleSwitchService {
  constructor(ctx, store) {
    this.ctx = ctx
    this.store = store
  }

  get(sessionId) {
    const style = this.store.get(sessionId)
    return {
      style,
      defaultStyle: this.store.load().default,
    }
  }

  set(sessionId, styleId) {
    const style = this.store.set(sessionId, styleId)
    this.ctx.emit?.('system-prompt/change')
    return {
      style,
      defaultStyle: this.store.load().default,
    }
  }
}

function isOwnerPeer(peer) {
  if (!peer) return true
  const kind = peer?.principal?.kind
  const interactions = peer?.interactions
  return (kind === undefined || kind === 'owner')
    && (interactions === undefined || interactions === 'answer')
}

class StyleSwitchRpcService extends Service {
  constructor(ctx, service) {
    super(ctx, SERVICE_KEY)
    this.service = service
    this.typertRemote = bindTypertRemote(this, SERVICE_KEY)
  }

  invoke(endpoint, payload = {}) {
    if (MUTATING_ENDPOINTS.has(endpoint) && !isOwnerPeer(this.ctx.invocation?.peer)) {
      throw new RemoteError(
        'styleSwitch/unauthorized',
        'Only the owner can change the speaking style.',
        { endpoint },
      )
    }
    try {
      switch (endpoint) {
        case 'get':
          return this.service.get(payload.sessionId)
        case 'set':
          return this.service.set(payload.sessionId, payload.style)
        default:
          throw new RemoteError(
            'styleSwitch/invalid',
            `Unknown dshStyleSwitch endpoint "${String(endpoint)}".`,
            { endpoint: String(endpoint) },
          )
      }
    } catch (error) {
      if (error?.isDSHRemoteError) throw error
      throw new RemoteError(
        'styleSwitch/error',
        error instanceof Error ? error.message : String(error),
        { endpoint: String(endpoint) },
        { cause: error },
      )
    }
  }

  async call(endpoint, payload) {
    return this.invoke(endpoint, payload ?? {})
  }
}

Object.defineProperty(StyleSwitchRpcService.prototype, REMOTE_MARKER, {
  configurable: true,
  value: {
    version: 1,
    methods: [
      {
        method: 'call',
        invocation: { kind: 'direct' },
      },
    ],
  },
})

export const inject = ['systemPrompt', 'typertGateway']

export function apply(ctx) {
  const store = new StyleSettingsStore(resolveDataDir())
  const service = new StyleSwitchService(ctx, store)

  const order =
    typeof ctx.systemPrompt?.getSectionOrder === 'function'
      ? (ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') ?? 10200) + 300
      : 10500

  ctx.effect(
    () =>
      ctx.systemPrompt.section({
        name: 'style-switch:voice',
        order,
        interpolate: false,
        text: (context) => renderStylePrompt(store.get(context?.session?.id)),
      }),
    'dsh-style-switch: system prompt section',
  )

  // A per-turn user-role guard refreshes the selected persona; non-fish personas
  // also carry anti-fish constraints. It is injected only when the current
  // human turn is admitted, so tool-continuation steps stay untouched.
  ctx.on('agent/pre-step', async ({ agent, signal }, next) => {
    const decision = await next()
    if (decision.kind === 'reject' || signal.aborted) return decision
    const humanMessages = decision.messages.filter((message) => message.source?.kind === 'user')
    if (humanMessages.length === 0) return decision
    try {
      const resetRequested = humanMessages.some((message) => {
        const text = (message.content ?? [])
          .filter((block) => block?.type === 'text' && typeof block.text === 'string')
          .map((block) => block.text)
          .join('')
          .trim()
        return isDshResetRequest(text)
      })
      if (resetRequested) {
        const current = store.get(agent.id)
        if (current !== 'dsh') {
          service.set(agent.id, 'dsh')
          const noticeText = '用户已明确要求切回原本的 DSH 原生风格。本轮及后续按 DSH 默认语气回答，关闭当前档位标志与反鱼味；直接回应用户本轮的问题。'
          const notice = createUserMessage({
            content: [{ type: 'text', text: `<system-reminder>\n${noticeText}\n</system-reminder>` }],
            source: {
              kind: 'style-switch',
              form: 'snapshot',
              sections: [{ name: 'style-switch:dsh-reset', text: noticeText }],
            },
          })
          return { ...decision, messages: [...decision.messages, notice] }
        }
        return decision
      }
      const style = store.get(agent.id)
      if (style === 'dsh') return decision
      const text = renderStyleReminder(style)
      if (!text) return decision
      const reminder = createUserMessage({
        content: [{ type: 'text', text: `<system-reminder>\n${text}\n</system-reminder>` }],
        source: {
          kind: 'style-switch',
          form: 'snapshot',
          sections: [{ name: 'style-switch:voice-reminder', text }],
        },
      })
      return { ...decision, messages: [...decision.messages, reminder] }
    } catch {
      // A style reminder must never block a turn; fall back to the system section only.
      return decision
    }
  }, { prepend: true })

  new StyleSwitchRpcService(ctx, service)
}
