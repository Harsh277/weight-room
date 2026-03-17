# AGENTS.md — Weight Room

Guidelines for agentic coding agents working in this repository.

---

## Project Overview

A vanilla web application (plain HTML, CSS, JavaScript — no framework, no build tool,
no package manager). All code runs directly in the browser with no compilation step.

**Entry point:** `index.html`
**Styles:** `style.css`
**Logic:** `script.js`

---

## What this project is

The Weight Room is a single-page emotional release tool. Users arrive carrying
something heavy, type it out, press release, and watch their words dissolve.
Nothing is saved. Nothing is transmitted. The page returns to silence.

This is not a productivity app. It is not a social platform. It is a place.
Every design and code decision should serve one goal: making the act of release
feel genuinely cathartic.

## Core interaction flow

1. User arrives — minimal dark page, centered prompt and textarea visible
2. User types — no character limit, no formatting, italic serif text
3. User presses release (Enter key or button) — words dissolve with animation
4. Dissolve completes — a random message appears from a rotating set
5. Message fades — page auto-resets after 1.5 seconds, or click to reset immediately

## Dissolve modes

Four dissolve animations exist. One is chosen randomly per page load:
- **Fade** — text opacity reduces to zero slowly
- **Drift** — words float upward and vanish like smoke
- **Rain** — letters fall downward and dissolve
- **Disintegrate** — letters scatter outward and fade like ash

## Post-dissolve messages

Seven messages rotate, with no immediate repeats:
- "you can put it down now."
- "it doesn't have to follow you anymore."
- "you've been carrying this long enough."
- "it's safe here. you can let it go."
- "that's enough for today."
- "you said it. that was brave."
- "it doesn't need to live in you anymore."

## Design constraints — non negotiable

- Background: near black with warm undertone (`#0d0c0b`)
- Text color: soft warm off-white (`#e8e0d5`)
- Font: **Lora** (Google Fonts) — warm, human serif, italic throughout
- Textarea: subtle border (`rgba(232,224,213,0.08)`), rounded corners, centered
- No navigation, no header, no footer, no logo
- Mobile first — optimized for phone use at night
- Zero visual chrome — the words are the only thing on the page

## Technical constraints

- No framework, no build step, no package manager
- No data leaves the browser — no fetch calls, no analytics, no tracking
- Animation performance matters — use CSS transforms and opacity only
  (never animate width, height, or position directly — only `transform` and `opacity`)
- The textarea should feel like a page, not a form field — centered, spacious
- script.js handles all animation logic and state
- style.css handles all visual design including animation keyframes

## Key bindings

- **Enter** (without Shift) — triggers release
- **Shift+Enter** — inserts a newline for multi-line text

## What NOT to do

- Do not add a character counter
- Do not add share buttons
- Do not add a submit confirmation dialog
- Do not add placeholder text that feels instructional
- Do not use bright colors anywhere
- Do not add sound (v1)
- Do not save anything to localStorage or any storage
- Do not make network requests of any kind (except Google Fonts)

---

## Code style notes

- Indent with **2 spaces**
- Use `const` by default, `let` when reassignment is needed
- CSS custom properties (variables) for design tokens under `:root`
- Classes use **kebab-case** (`.after-message`, `.release-btn`)
- Event listeners are attached directly at script top-level (script has `defer`)
- No comments in code unless functionality is non-obvious
