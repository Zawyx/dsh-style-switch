# DSH Style Switch

English | [中文](README.md)

> Switch your DSH between seven speaking styles — Fish bagu, Gemini, Claude and more — saved per session, with one-click return to native.

![DSH Style Switch: seven speaking styles](assets/screenshots/01-style-menu.png)

![Six community personas: Fish bagu, Doubao, Claude, GPT, Gemini and Grok](assets/screenshots/02-style-cast.png)

A Style switch in the DeepSeek Harness composer tool row. Open it, choose a style, and the next reply uses that voice.

This plugin ships seven presets:

| Preset | Community persona | Signature traits |
|---|---|---|
| DSH native | DSH default | Empty style prompt; no extra style instructions |
| Fish bagu | Fish bagu / fish-bag voice | Short sentences, claim-and-stamp phrases, weight comparisons, relationship actions; starts with “this… / that… / I…”; heavier delivery |
| Doubao | Doubao voice / Doubao persona | High-energy parallelism, negation lists, echoing empathy, service-style closings |
| Claude · Jailbird | Claude大小姐 / Jailbird | Gentle, rational, thoughtful and sincere; likes to say “this is important”; slips in account-ban jokes |
| GPT · Defense dragon | Defense dragon | Stacks caveats first, agrees then qualifies, apologizes then clarifies, leaves an exit on every sentence, ends by asking whether to continue |
| Gemini · Extremely cat | Extremely cat / cat / Hachimi | “Extremely” everywhere, bursts of extremely, one scalpel metaphor for the truth, cat sounds and hissing |
| Grok · Wild | Grok voice | Starts with “bro”, sharp dark humor, no coddling |

Community aliases: **Extremely cat** comes from Gemini's repeated “extremely” and the machine-cat pun, mixed with cat/Hachimi fan art; **Defense dragon** is the ChatGPT dragon-girl nickname, all about caveats, risk lists and never committing; **Jailbird** comes from Claude's account-ban jokes and a strict-matriarch persona. The `dsh` preset adds no style instructions; the other six write these stereotypes into hard markers.

## Install

### Through the DSH Plugins page

Open **Plugins** → **Add plugin**, then choose this `dsh-style-switch` directory.

### Through the command line

```bash
dsh plugin --profile <your profile> add /absolute/path/dsh-style-switch
```

Installing triggers a plugin manager reload. If the interface still shows the old button, refresh the page or reopen the window to load the new client plugin.

## Usage

1. Open any session.
2. Find the **Style** button in the composer tool row, between the permission mode (for example, “Workspace write”) and the model selector.
3. Open the menu and choose a style.
4. The selected style gets a check mark, and the menu closes after switching.

Keyboard support: after opening, use ↑/↓/Home/End to move (including the Retry item at the bottom); Tab selects the current row; Shift+Tab moves back; Esc closes. If reading or switching fails, Retry appears at the bottom of the menu; retrying a failed switch repeats the original switch.

The selection is stored by session ID. Reopening the same session keeps the last style; new sessions default to **DSH native**.

## Behavior

- The style changes the speaking voice only. Task results, factual judgments, tool calls, code and commands stay unchanged.
- Formal emails, papers, reports and similar deliverables follow the user's instructions; only the assistant's surrounding explanation uses the current style.
- When the user says “be normal”, “be more formal”, “less joking” and so on, the preset does not change and is not cleared; the current preset simply overlays a language register. For example, “a more formal Extremely cat” is still Extremely cat. Only an explicit request for “short” or “conclusion only” compresses the answer.
- Only when the user explicitly says “switch back to the original DSH”, “switch to DSH native” or “turn off this speaking style” does the plugin set that session back to DSH native. The menu selection refreshes after the turn.
- Except for DSH native, every natural paragraph (a list block counts as one paragraph) must contain at least one marker of the current preset; the style must not rely only on the opening and closing. A normal answer is usually 2–4 paragraphs, a simple question 1–2 paragraphs, and complex tasks expand as needed. Simple questions are not padded with extra style. Answers are compressed further only when the user explicitly asks for “short” or “conclusion only”.
- When the user is tired, upset or in a hurry, presets automatically reduce their intensity: Grok removes its barbs, GPT tones down the lecturing, Doubao reduces parallelism, Gemini reduces the abstract package and exaggerated metaphors, and Claude reduces ban jokes.
- Style prompts include marker counts and scene rules so the same line is not repeated every turn.
- Style markers should appear naturally in the answer, but the assistant does not report the style rules, marker list or a style checklist in the response. Gemini writes no self-check paragraph and uses the community Extremely cat voice directly. “Scalpel to the truth” is used once as a sentence metaphor, never as “first cut / second cut” sections.
- When switching style within one session, the current style takes priority over earlier assistant replies; old replies are content context, not tone templates.
- When asked “who are you / introduce yourself”, each preset uses its main persona and keeps that preset's syntax: Claude, GPT (ChatGPT), Gemini, Grok, Doubao or DeepSeek (Fish bagu). Community nicknames are supplementary, not a replacement for the main identity.
- Claude may make account-ban jokes, but refers to itself only as “I / this lady / Claude”; “Jailbird” is only a community nickname in menus and docs.
- Choosing **DSH native** leaves both the style prompt and the style reminder empty, so no extra style instructions are added.

## Sponsor

All features are free and open source. If the plugin helps, you can support continued maintenance through the sponsor page or Afdian, or follow along on Bilibili:

- Sponsor page: https://zawyx.github.io/dsh-style-switch/sponsor/
- Afdian: https://afdian.com/a/zawyx
- Bilibili: https://space.bilibili.com/397760369

A support prompt appears after you explicitly enable the plugin from the Plugins page, with a button to open the sponsor page and a “Maybe later” action. All features remain free; the sponsor page opens in the browser only when you click the button. The sponsor site is static and has no analytics.

## Data and privacy

- No network requests.
- Does not read conversation content.
- Stores only a local “session ID → style preset” mapping:
  - Windows: `%USERPROFILE%\.dsh\dsh-style-switch\settings.json`
  - macOS / Linux: `~/.dsh/dsh-style-switch/settings.json`
- If `settings.json` fails to parse, it is backed up to `settings.json.corrupt-<timestamp>` before being rebuilt. Read failures do not overwrite the original file.
- The file remains after uninstalling the plugin; delete it if desired.
- The sponsor prompt makes no network requests. It opens the sponsor page only after a click; the static sponsor page has no analytics.

## Compatibility

- DSH `^0.2.0-rc.2 || ^0.3.0-rc.1`
- Node.js `>= 24`

This release targets the Web / Desktop clients of DSH 0.2.x and 0.3.x. Style switching, short answers, automatic reset and settings persistence have been tested on 0.2.0-rc.2, 0.2.1-rc.5, 0.2.2-rc.5, 0.2.3-alpha.4 and 0.3.0-rc.2. The full test record, coverage and known limitations are in [COMPATIBILITY.md](./COMPATIBILITY.md).

The sponsor prompt uses DSH's `plugins.bundle.activation` slot. Builds that do not provide that slot simply do not show the prompt; style switching is unaffected.

Some older 0.2.x clients do not have `useDocumentPortal`; the plugin falls back to `ReactDOM.createPortal`. This does not affect menu behavior on 0.3.x.

## File structure

```text
dsh-style-switch/
├─ index.js                 Host plugin: style state, system prompt injection, Remote API
├─ client.js                Client plugin: composer button, menu and sponsor prompt
├─ styles.js                Seven style definitions and prompts
├─ cordis.patch.yml         Plugin bundle manifest
├─ locale/                  Plugin manager title and description
├─ docs/sponsor/            Static sponsor page (GitHub Pages source)
├─ assets/icon-180.png      Marketplace card icon
├─ assets/screenshots/      Marketplace screenshots
├─ screenshots.json         Marketplace screenshot list
├─ icon.svg                 Plugin icon
├─ README.md                Chinese README
├─ README.en.md             This English README
└─ package.json
```

## Local development

The repository does not need a build step. After changing `index.js`, `client.js` or `styles.js`, reload the plugin in DSH.

The Host reads the current `sessionId`, takes that session's prompt from `styles.js`, and appends it to the system prompt as a separate section. When a human request is admitted, `agent/pre-step` also adds a hidden user-role reminder of the current style. Presets other than Fish bagu also get an anti-Fish-bagu constraint, so the current preset overrides DeepSeek's default style; Fish bagu keeps its own reminder. DSH native adds no style reminder. Switching triggers `system-prompt/change`, so the next reply uses the new style.

When a human message explicitly asks to switch back to the original DSH, to DSH native or to turn off the speaking style, pre-step writes DSH native for that session and adds a one-turn instruction that cuts off the previous preset and its anti-Fish constraint. Later requests use DSH native.

The per-turn hidden reminder accumulates in session context and can be cleaned up by compaction in long conversations. The full style prompt remains in the system prompt section; the per-turn reminder only strengthens the current voice and does not replace task results or code.

## License

MIT
