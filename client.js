window.__ModuleLoader__.load({
  id: 'dsh-style-switch',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const {
      useCallback,
      useEffect,
      useId,
      useLayoutEffect,
      useRef,
      useState,
    } = React

    const NS = 'dsh-style-switch'
    const STYLE_IDS = ['dsh', 'fish', 'doubao', 'claude', 'gpt', 'gemini', 'grok']
    const SPONSOR_URL = 'https://zawyx.github.io/dsh-style-switch/sponsor/'

    function useFallbackDocumentPortal() {
      return useCallback(({ children }) => ReactDOM.createPortal(children, document.body), [])
    }

    const MESSAGES = {
      zh: {
        'trigger.label': '风格',
        'trigger.loading': '读取中',
        'trigger.error': '读取失败',
        'trigger.aria.prefix': '切换说话风格，当前：',
        'trigger.help': '只改说话口吻，代码与交付物照常处理',
        'menu.title': '说话风格',
        'menu.hint': '仅当前会话 · 下一轮生效',
        'menu.aria': '选择说话风格',
        'status.error': '读取失败，请重试',
        'status.saveError': '切换失败，请重试',
        'status.storageError': '设置文件读写失败，请检查权限后重试',
        'status.retry': '重试',
        'status.saving': '切换中…',
        'status.switched': '已切换说话风格：',
        'error.unauthorized': '只有当前用户可以切换风格',
        'error.invalid': '这个风格档位不存在',
        'style.dsh.label': 'DSH 原生',
        'style.dsh.short': 'DSH 原生',
        'style.fish.label': '鱼八股',
        'style.fish.short': '鱼八股',
        'style.doubao.label': '豆包',
        'style.doubao.short': '豆包',
        'style.claude.label': 'Claude · 克牢德',
        'style.claude.short': '克牢德',
        'style.gpt.label': 'GPT · 防御龙',
        'style.gpt.short': '防御龙',
        'style.gemini.label': 'Gemini · 极其猫',
        'style.gemini.short': '极其猫',
        'style.grok.label': 'Grok · 狂野风',
        'style.grok.short': 'Grok',
        'sponsor.close': '关闭',
        'sponsor.kicker': 'SUPPORT',
        'sponsor.title': '支持 dsh-style-switch',
        'sponsor.body': '这个插件免费、开源，也会继续更新。如果它让你的 DSH 好用了一点，欢迎去赞助页请我喝杯咖啡。',
        'sponsor.note': '不赞助也能使用全部功能；页面不会自动打开，只有你点按钮才会跳转。',
        'sponsor.cta': '去赞助页看看',
        'sponsor.later': '以后再说',
      },
      en: {
        'trigger.label': 'Style',
        'trigger.loading': 'Loading',
        'trigger.error': 'Unavailable',
        'trigger.aria.prefix': 'Change speaking style. Current: ',
        'trigger.help': 'Changes wording only; code and deliverables follow the task',
        'menu.title': 'Speaking style',
        'menu.hint': 'This session only · applies next turn',
        'menu.aria': 'Choose a speaking style',
        'status.error': 'Could not load. Try again.',
        'status.saveError': 'Could not switch. Try again.',
        'status.storageError': 'Settings could not be read or written. Check permissions and try again.',
        'status.retry': 'Retry',
        'status.saving': 'Switching…',
        'status.switched': 'Speaking style changed to ',
        'error.unauthorized': 'Only the current user can change the style',
        'error.invalid': 'That style preset does not exist',
        'style.dsh.label': 'DSH native',
        'style.dsh.short': 'DSH native',
        'style.fish.label': 'Fish bagu',
        'style.fish.short': 'Fish bagu',
        'style.doubao.label': 'Doubao',
        'style.doubao.short': 'Doubao',
        'style.claude.label': 'Claude · Jailbird',
        'style.claude.short': 'Jailbird',
        'style.gpt.label': 'GPT · Defense dragon',
        'style.gpt.short': 'Defense dragon',
        'style.gemini.label': 'Gemini · Extremely cat',
        'style.gemini.short': 'Extremely cat',
        'style.grok.label': 'Grok · Wild',
        'style.grok.short': 'Grok',
        'sponsor.close': 'Close',
        'sponsor.kicker': 'SUPPORT',
        'sponsor.title': 'Support dsh-style-switch',
        'sponsor.body': 'This plugin is free, open source, and still maintained. If it makes your DSH a little better, you can visit the sponsor page.',
        'sponsor.note': 'All features stay free. Nothing opens automatically; the page opens only when you click.',
        'sponsor.cta': 'Open sponsor page',
        'sponsor.later': 'Maybe later',
      },
    }

    const CSS = `
.dss-root { position: relative; min-width: 0; display: inline-flex; }
.dss-trigger {
  display: flex; align-items: center; gap: 4px; min-width: 0; max-width: 232px;
  height: 28px; padding: 0 4px 0 8px; border: 0; border-radius: var(--dsw-radius-sm);
  outline: none; background: transparent; color: var(--dsw-alias-label-secondary);
  font-size: 13px; line-height: 20px; font-weight: 400; white-space: nowrap; cursor: pointer;
}
.dss-trigger:hover, .dss-trigger[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-hover); }
.dss-trigger:focus-visible { box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }
.dss-icon, .dss-chevron { flex: none; color: var(--dsw-alias-label-caption); }
.dss-chevron { transition: transform 120ms ease; }
.dss-chevron-open { transform: rotate(180deg); }
.dss-spinner { flex: none; color: var(--dsw-alias-label-caption); animation: dss-spin 900ms linear infinite; }
@keyframes dss-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .dss-spinner { animation: none; } }
.dss-prefix { flex: none; color: var(--dsw-alias-label-caption); }
.dss-value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dss-menu {
  box-sizing: border-box; position: fixed; z-index: 1100; display: flex; flex-direction: column;
  overflow: hidden; padding: 4px; border: 0; isolation: isolate;
  border-radius: var(--dsw-radius-lg);
  background: transparent;
  box-shadow: var(--dsw-elevation-prominent); color: var(--dsw-alias-label-primary);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}
.dss-menu-material {
  position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
  background: var(--dsw-menu-surface-fill);
  backdrop-filter: var(--dsw-menu-backdrop-filter);
}
html[data-platform="darwin"] .dss-menu { background: var(--dsw-alias-bg-base); }
.dss-menu:focus { outline: none; }
.dss-menu[aria-busy="true"] .dss-option { cursor: progress; }
.dss-retry {
  flex: none; padding: 0; border: 0; background: transparent; color: inherit;
  font: inherit; font-weight: 600; cursor: pointer;
}
.dss-retry:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }
.dss-option:focus-visible { background: var(--dsw-alias-interactive-bg-hover); outline: none; }
@media (hover: hover) {
  .dss-option:hover:not([aria-disabled="true"]) { background: var(--dsw-alias-interactive-bg-hover); }
}
.dss-header { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 6px 8px 5px; }
.dss-title { flex: none; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dss-hint {
  min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-size: 11px; color: var(--dsw-alias-label-tertiary);
}
.dss-list { display: flex; flex-direction: column; gap: 1px; min-height: 0; overflow: auto; }
.dss-option {
  display: flex; align-items: center; gap: 8px; width: 100%; padding: 7px 8px;
  border: 0; border-radius: var(--dsw-radius-md); background: transparent; color: inherit;
  text-align: left; font: inherit; cursor: pointer;
}
.dss-option[aria-disabled="true"] { cursor: progress; opacity: 0.55; }
.dss-option-text { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 1px; }
.dss-option-label { font-size: 13px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dss-check { flex: none; width: 14px; height: 14px; color: var(--dsw-alias-label-primary); opacity: 0; }
.dss-option[aria-checked="true"] .dss-check { opacity: 1; }
.dss-error {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;
  margin: 2px 4px 4px; padding: 6px 7px; border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-interactive-bg-hover-danger);
  color: var(--dsw-alias-state-error-primary); font-size: 11px; line-height: 16px;
}
.dss-sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
.dss-sponsor-backdrop {
  position: fixed; z-index: 1000; inset: 0; display: grid; place-items: center; padding: 18px;
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #000) 48%, transparent);
  backdrop-filter: blur(5px);
}
.dss-sponsor-dialog {
  position: relative; display: flex; width: min(420px, 100%); padding: 24px; flex-direction: column; gap: 11px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-lg, 16px);
  background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 20px 52px rgba(0, 0, 0, 0.32));
  line-height: 1.6; animation: dss-sponsor-in 140ms ease-out;
}
.dss-sponsor-close {
  position: absolute; top: 12px; right: 12px; display: grid; width: 28px; height: 28px; padding: 0;
  place-items: center; border: 0; border-radius: 8px; background: transparent;
  color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 18px; line-height: 1; cursor: pointer;
}
.dss-sponsor-close:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dss-sponsor-kicker { margin: 0 28px 0 0; color: var(--dsw-alias-brand-primary); font-size: 11px; font-weight: 650; letter-spacing: 0.08em; }
.dss-sponsor-title { margin: 0 28px 0 0; font-size: 18px; font-weight: 650; line-height: 1.35; }
.dss-sponsor-body { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.7; }
.dss-sponsor-note { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.6; }
.dss-sponsor-actions { display: flex; margin-top: 8px; flex-wrap: wrap; gap: 8px; }
.dss-sponsor-primary, .dss-sponsor-secondary {
  min-height: 34px; padding: 0 14px; border-radius: var(--dsw-radius-md, 9px);
  font: inherit; font-size: 13px; font-weight: 550; cursor: pointer;
}
.dss-sponsor-primary { border: 0; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.dss-sponsor-primary:hover { background: var(--dsw-alias-button-primary-hover); }
.dss-sponsor-secondary { border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-primary); }
.dss-sponsor-secondary:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dss-sponsor-primary:focus-visible, .dss-sponsor-secondary:focus-visible, .dss-sponsor-close:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px;
}
@keyframes dss-sponsor-in {
  from { opacity: 0; transform: translateY(6px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@media (max-width: 520px) {
  .dss-sponsor-actions { flex-direction: column; }
  .dss-sponsor-primary, .dss-sponsor-secondary { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .dss-sponsor-dialog { animation: none; }
}
`

    function IconVoice({ size = 15 }) {
      return h('svg', {
        className: 'dss-icon', width: size, height: size, viewBox: '0 0 24 24',
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.8,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
      h('path', { d: 'M5 6.5h14v9.5a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z' }),
      h('path', { d: 'M7.5 10.5h6.5M7.5 13.7h4' }))
    }

    function IconChevron({ open }) {
      return h('svg', {
        className: `dss-chevron${open ? ' dss-chevron-open' : ''}`,
        width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'm6 9 6 6 6-6' }))
    }

    function IconCheck() {
      return h('svg', {
        className: 'dss-check', width: 14, height: 14, viewBox: '0 0 24 24',
        fill: 'none', stroke: 'currentColor', strokeWidth: 2.2,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'm5 12.5 4.5 4.5L19 7.5' }))
    }

    function IconSpinner() {
      return h('svg', {
        className: 'dss-spinner', width: 12, height: 12, viewBox: '0 0 24 24',
        fill: 'none', stroke: 'currentColor', strokeWidth: 2.2,
        strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M12 3a9 9 0 1 0 9 9' }))
    }

    function unwrapRemote(result) {
      if (result && typeof result === 'object' && 'ok' in result) {
        if (result.ok) return result.value
        const error = result.error ?? {}
        const wrapped = new Error(error.message ?? 'Style request failed')
        wrapped.code = error.code
        wrapped.details = error.details
        throw wrapped
      }
      return result
    }

    async function rpc(ctx, endpoint, payload, signal) {
      const transport = ctx?.connection?.rpc
      if (!transport || typeof transport.call !== 'function') {
        throw new Error('DSH connection is not available')
      }
      const response = await transport.call(
        '/api',
        'dshStyleSwitch/call',
        { args: { endpoint, payload } },
        signal,
      )
      return unwrapRemote(response)
    }

    function normalizeStyle(value) {
      return typeof value === 'string' && STYLE_IDS.includes(value) ? value : null
    }

    function localizeError(reason, t, action = 'load') {
      const code = reason?.code ?? reason?.details?.code
      const text = code === 'styleSwitch/unauthorized'
        ? t('error.unauthorized')
        : code === 'styleSwitch/invalid'
          ? t('error.invalid')
          : code === 'styleSwitch/error'
            ? t('status.storageError')
            : t(action === 'save' ? 'status.saveError' : 'status.error')
      return {
        text,
        detail: reason instanceof Error ? reason.message : String(reason),
        action,
      }
    }

    function StyleControl({ ctx, t, sessionId, useDocumentPortal, useSessionStatus }) {
      const usePortal = typeof useDocumentPortal === 'function' ? useDocumentPortal : useFallbackDocumentPortal
      const Portal = usePortal()
      const useStatus = typeof useSessionStatus === 'function' ? useSessionStatus : null
      const sessionRunning = useStatus ? useStatus((snapshot) => snapshot.get(sessionId)?.running) : undefined
      const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
      const [style, setStyle] = useState(null)
      const [open, setOpen] = useState(false)
      const [pending, setPending] = useState(null)
      const [error, setError] = useState(null)
      const [announcement, setAnnouncement] = useState('')
      const [position, setPosition] = useState(null)
      const triggerRef = useRef(null)
      const menuRef = useRef(null)
      const rootRef = useRef(null)
      const requestSeq = useRef(0)
      const initialFocusRef = useRef('selected')
      const pendingRef = useRef(null)
      const activeSessionRef = useRef(sessionId)
      activeSessionRef.current = sessionId

      const labelOf = useCallback((styleId) => {
        if (!styleId) return t('trigger.loading')
        return t(`style.${styleId}.label`)
      }, [t])

      const shortLabelOf = useCallback((styleId) => {
        if (!styleId) return t('trigger.loading')
        return t(`style.${styleId}.short`)
      }, [t])

      const refresh = useCallback(async (signal) => {
        if (pendingRef.current) return
        const seq = ++requestSeq.current
        try {
          const result = await rpc(ctx, 'get', { sessionId }, signal)
          if (signal?.aborted || seq !== requestSeq.current) return
          const received = normalizeStyle(result?.style)
          if (!received) throw new Error('Invalid style response')
          setStyle(received)
          setError(null)
        } catch (reason) {
          if (signal?.aborted || seq !== requestSeq.current) return
          setError(localizeError(reason, t, 'load'))
        }
      }, [ctx, sessionId, t])

      useEffect(() => {
        const controller = new AbortController()
        requestSeq.current += 1
        pendingRef.current = null
        setStyle(null)
        setOpen(false)
        setPending(null)
        setError(null)
        setAnnouncement('')
        setPosition(null)
        void refresh(controller.signal)
        return () => {
          requestSeq.current += 1
          controller.abort()
        }
      }, [refresh])

      useEffect(() => {
        if (sessionRunning === false) void refresh()
      }, [refresh, sessionRunning])

      useEffect(() => {
        if (!open) return undefined
        const onPointerDown = (event) => {
          const target = event.target
          if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
          setOpen(false)
        }
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
          triggerRef.current?.focus()
        }
        const onWindowBlur = () => {
          setOpen(false)
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('blur', onWindowBlur)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
          window.removeEventListener('blur', onWindowBlur)
        }
      }, [open])

      const placeMenu = useCallback(() => {
        const trigger = triggerRef.current
        if (!trigger) return
        const viewport = window.visualViewport
        const offsetTop = viewport?.offsetTop ?? 0
        const offsetLeft = viewport?.offsetLeft ?? 0
        const viewportWidth = viewport?.width ?? window.innerWidth
        const viewportHeight = viewport?.height ?? window.innerHeight
        const rect = trigger.getBoundingClientRect()
        const triggerTop = rect.top - offsetTop
        const triggerBottom = rect.bottom - offsetTop
        const triggerLeft = rect.left - offsetLeft
        const width = Math.min(308, Math.max(0, viewportWidth - 24))
        const left = Math.min(Math.max(12, triggerLeft), Math.max(12, viewportWidth - width - 12))
        const gap = 8
        const margin = 12
        const spaceAbove = triggerTop - gap - margin
        const spaceBelow = viewportHeight - triggerBottom - gap - margin
        const openDown = spaceAbove < 220 && spaceBelow > spaceAbove
        const maxHeight = Math.min(420, Math.max(0, openDown ? spaceBelow : spaceAbove))
        const next = {
          left,
          width,
          maxHeight,
          mode: openDown ? 'down' : 'up',
        }
        if (openDown) next.top = triggerBottom + gap
        else next.bottom = viewportHeight - triggerTop + gap
        setPosition(next)
      }, [])

      useLayoutEffect(() => {
        if (!open) return undefined
        placeMenu()
        window.addEventListener('resize', placeMenu)
        window.addEventListener('scroll', placeMenu, true)
        window.visualViewport?.addEventListener('resize', placeMenu)
        window.visualViewport?.addEventListener('scroll', placeMenu)
        return () => {
          window.removeEventListener('resize', placeMenu)
          window.removeEventListener('scroll', placeMenu, true)
          window.visualViewport?.removeEventListener('resize', placeMenu)
          window.visualViewport?.removeEventListener('scroll', placeMenu)
        }
      }, [open, placeMenu])

      useEffect(() => {
        if (!open) return undefined
        const frame = requestAnimationFrame(() => {
          const rows = Array.from(menuRef.current?.querySelectorAll('[role="menuitemradio"]') ?? [])
          const target = initialFocusRef.current === 'last'
            ? rows[rows.length - 1]
            : menuRef.current?.querySelector('[data-selected="true"]') ?? rows[0]
          target?.focus()
        })
        return () => cancelAnimationFrame(frame)
      }, [open])

      const choose = useCallback(async (nextStyle) => {
        if (pendingRef.current) return
        const sourceSession = sessionId
        const requestId = ++requestSeq.current
        setError(null)
        if (nextStyle === style) {
          setOpen(false)
          triggerRef.current?.focus()
          return
        }
        pendingRef.current = nextStyle
        setPending(nextStyle)
        try {
          const result = await rpc(ctx, 'set', { sessionId: sourceSession, style: nextStyle })
          if (activeSessionRef.current !== sourceSession || requestSeq.current !== requestId) return
          const applied = normalizeStyle(result?.style)
          if (!applied) throw new Error('Invalid style response')
          const focusWasInside = menuRef.current?.contains(document.activeElement) === true
            || triggerRef.current?.contains(document.activeElement) === true
          setStyle(applied)
          setAnnouncement(`${t('status.switched')}${labelOf(applied)}`)
          setOpen(false)
          if (focusWasInside) triggerRef.current?.focus()
        } catch (reason) {
          if (activeSessionRef.current !== sourceSession || requestSeq.current !== requestId) return
          setError({
            ...localizeError(reason, t, 'save'),
            styleId: nextStyle,
          })
        } finally {
          if (activeSessionRef.current === sourceSession && requestSeq.current === requestId) {
            pendingRef.current = null
            setPending(null)
          }
        }
      }, [ctx, labelOf, sessionId, style, t])

      const onMenuKeyDown = (event) => {
        if (event.key === 'Tab') {
          if (event.shiftKey) {
            event.preventDefault()
            setOpen(false)
            triggerRef.current?.focus()
            return
          }
          const focused = document.activeElement
          const row = focused && typeof focused.closest === 'function'
            ? focused.closest('[role="menuitemradio"]')
            : null
          if (row && menuRef.current?.contains(row)) {
            event.preventDefault()
            const styleId = row.getAttribute('data-style-id')
            if (styleId) void choose(styleId)
          }
          return
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
        const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitemradio"], .dss-retry') ?? [])
        if (items.length === 0) return
        event.preventDefault()
        const current = items.indexOf(document.activeElement)
        let next = current
        if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % items.length
        else if (event.key === 'ArrowUp') next = current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = items.length - 1
        items[next]?.focus()
      }

      const onBlurHandler = (event) => {
        const next = event.relatedTarget
        if (!next) return
        if (rootRef.current?.contains(next) || menuRef.current?.contains(next)) return
        setOpen(false)
      }

      const openMenu = (focusMode) => {
        initialFocusRef.current = focusMode
        if (!error || error.action !== 'save') {
          setError(null)
          void refresh()
        }
        setOpen(true)
      }

      const currentLabel = style ? shortLabelOf(style) : error ? t('trigger.error') : t('trigger.loading')
      const fullLabel = style ? labelOf(style) : currentLabel

      return h('div', { className: 'dss-root', ref: rootRef, onBlur: onBlurHandler },
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'dss-trigger',
          title: pending ? `${t('trigger.label')} · ${t('status.saving')}` : `${t('trigger.label')} · ${fullLabel}\n${t('trigger.help')}`,
          'aria-label': `${t('trigger.aria.prefix')}${fullLabel}`,
          'aria-busy': pending !== null,
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-controls': open ? `dss-menu-${id}` : undefined,
          onClick: () => {
            if (open) {
              setOpen(false)
              return
            }
            openMenu('selected')
          },
          onKeyDown: (event) => {
            if (event.key === 'Tab' && open) {
              event.preventDefault()
              if (event.shiftKey) {
                setOpen(false)
                triggerRef.current?.focus()
                return
              }
              const target = menuRef.current?.querySelector('[data-selected="true"]')
                ?? menuRef.current?.querySelector('[role="menuitemradio"]')
              target?.focus()
              return
            }
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
            event.preventDefault()
            openMenu(event.key === 'ArrowUp' ? 'last' : 'selected')
          },
        },
        h(IconVoice),
        h('span', { className: 'dss-prefix' }, t('trigger.label')),
        h('span', { className: 'dss-value' }, currentLabel),
        pending ? h(IconSpinner) : h(IconChevron, { open })),
        h('span', { className: 'dss-sr-only', role: 'status', 'aria-live': 'polite' }, announcement),
        open && Portal && h(Portal, null,
          h('div', {
            ref: menuRef,
            id: `dss-menu-${id}`,
            className: 'dss-menu',
            role: 'menu',
            'aria-label': t('menu.aria'),
            'aria-busy': pending !== null,
            style: position ? {
              left: `${position.left}px`,
              width: `${position.width}px`,
              maxHeight: `${position.maxHeight}px`,
              ...(position.mode === 'down'
                ? { top: `${position.top}px` }
                : { bottom: `${position.bottom}px` }),
            } : { visibility: 'hidden' },
            onKeyDown: onMenuKeyDown,
            onBlur: onBlurHandler,
          },
          h('div', { className: 'dss-menu-material', 'aria-hidden': true }),
          h('div', { className: 'dss-header' },
            h('span', { className: 'dss-title' }, t('menu.title')),
            h('span', { className: 'dss-hint' }, t('menu.hint'))),
          h('div', { className: 'dss-list' },
            STYLE_IDS.map((styleId) => {
              const selected = styleId === style
              return h('button', {
                key: styleId,
                type: 'button',
                role: 'menuitemradio',
                'aria-checked': selected,
                'aria-disabled': pending !== null,
                'data-selected': selected ? 'true' : undefined,
                'data-style-id': styleId,
                className: 'dss-option',
                onClick: () => { void choose(styleId) },
              },
              h('span', { className: 'dss-option-text' },
                h('span', { className: 'dss-option-label' }, t(`style.${styleId}.label`))),
              h(IconCheck))
            })),
          error && h('div', { className: 'dss-error', role: 'alert', title: error.detail },
            h('span', null, error.text),
            h('button', {
              type: 'button',
              className: 'dss-retry',
              onClick: () => {
                if (error?.action === 'save' && error.styleId) {
                  void choose(error.styleId)
                  return
                }
                setError(null)
                void refresh()
              },
            }, t('status.retry'))))))
    }

    function SponsorPrompt({ t, onDismiss, useDocumentPortal }) {
      const usePortal = typeof useDocumentPortal === 'function' ? useDocumentPortal : useFallbackDocumentPortal
      const Portal = usePortal()
      const titleId = useId()
      const dialogRef = useRef(null)
      const primaryRef = useRef(null)

      useEffect(() => {
        const previous = document.activeElement
        primaryRef.current?.focus()

        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            onDismiss()
            return
          }
          if (event.key !== 'Tab' || !dialogRef.current) return
          const buttons = Array.from(dialogRef.current.querySelectorAll('button')).filter((button) => !button.disabled)
          if (buttons.length === 0) return
          const first = buttons[0]
          const last = buttons[buttons.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            event.stopPropagation()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            event.stopPropagation()
            first.focus()
          }
        }

        document.addEventListener('keydown', onKeyDown, true)
        return () => {
          document.removeEventListener('keydown', onKeyDown, true)
          if (previous && typeof previous.focus === 'function') previous.focus()
        }
      }, [onDismiss])

      if (!Portal) return null

      const openSponsor = () => {
        window.open(SPONSOR_URL, '_blank', 'noopener,noreferrer')
        onDismiss()
      }

      return h(Portal, null,
        h('div', {
          className: 'dss-sponsor-backdrop',
          role: 'presentation',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) onDismiss()
          },
        },
        h('section', {
          ref: dialogRef,
          className: 'dss-sponsor-dialog',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': titleId,
        },
        h('button', {
          type: 'button',
          className: 'dss-sponsor-close',
          'aria-label': t('sponsor.close'),
          onClick: onDismiss,
        }, '×'),
        h('p', { className: 'dss-sponsor-kicker' }, t('sponsor.kicker')),
        h('h2', { id: titleId, className: 'dss-sponsor-title' }, t('sponsor.title')),
        h('p', { className: 'dss-sponsor-body' }, t('sponsor.body')),
        h('p', { className: 'dss-sponsor-note' }, t('sponsor.note')),
        h('div', { className: 'dss-sponsor-actions' },
          h('button', {
            ref: primaryRef,
            type: 'button',
            className: 'dss-sponsor-primary',
            onClick: openSponsor,
          }, t('sponsor.cta')),
          h('button', {
            type: 'button',
            className: 'dss-sponsor-secondary',
            onClick: onDismiss,
          }, t('sponsor.later'))))))
    }

    return {
      inject: ['connection', 'locale', 'slots'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, MESSAGES))
        const t = ctx.locale.bind(NS)

        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.plugin = NS
          style.textContent = CSS
          document.head.append(style)
          return () => style.remove()
        })

        ctx.effect(() =>
          ctx.slots.inject('conversation.input.left', () =>
            ctx.slots.register({
              name: 'conversation.input.left',
              id: NS,
              order: 50,
              label: () => t('trigger.label'),
              locale: NS,
              inject: () => ({ ctx, t }),
            }, StyleControl)))

        ctx.effect(() => {
          try {
            return ctx.slots.inject('plugins.bundle.activation', () =>
              ctx.slots.register({
                name: 'plugins.bundle.activation',
                key: NS,
                locale: NS,
                inject: () => ({ t }),
              }, SponsorPrompt))
          } catch {
            return undefined
          }
        })
      },
    }
  },
})
