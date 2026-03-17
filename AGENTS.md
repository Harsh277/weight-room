# AGENTS.md — Weight Room

Guidelines for agentic coding agents working in this repository.

---

## Project Overview

A vanilla web application (plain HTML, CSS, JavaScript — no framework, no build tool,
no package manager). All code runs directly in the browser with no compilation step.

**Entry point:** `index.html`
**Styles:** `style.css`
**Logic:** `script.js` (and any additional `.js` files linked from `index.html`)

---

## What this project is

The Weight Room is a single-page emotional release tool. Users arrive carrying
something heavy, type it out, press release, and watch their words dissolve.
Nothing is saved. Nothing is transmitted. The page returns to silence.

This is not a productivity app. It is not a social platform. It is a place.
Every design and code decision should serve one goal: making the act of release
feel genuinely cathartic.

## Core interaction flow

1. User arrives — minimal dark page, single prompt visible
2. User types — no character limit, no formatting, just text
3. User presses release — words begin to dissolve
4. Dissolve completes — a short message appears briefly
5. Silence — page returns to its original empty state

## Dissolve modes

Four dissolve animations exist. One is chosen randomly per session:
- Fade — text opacity reduces to zero slowly
- Drift — words float upward and vanish like smoke
- Rain — letters fall downward and dissolve
- Disintegrate — letters scatter outward and fade like ash

## Design constraints — non negotiable

- Background: near black with warm undertone (~#0d0c0b)
- Text color: soft warm off-white (~#e8e0d5)
- Font: single elegant choice, nothing clinical or techy
- No borders on the textarea
- No button that looks like a standard UI button
- No navigation, no header, no footer, no logo
- Mobile first — optimized for phone use at night
- Zero visual chrome — the words are the only thing on the page

## Copy constraints

Every word on this page matters. Suggestions:
- Prompt: "what are you carrying today?" (lowercase intentional)
- Release button: "let it go" or "release" (lowercase, minimal)
- Post-dissolve message: "you can put it down now" (lowercase, warm, brief)
- Do not add instructional text, tooltips, or helper copy

## Technical constraints

- No framework, no build step, no package manager
- No data leaves the browser — no fetch calls, no analytics, no tracking
- Animation performance matters — use CSS transforms and opacity only
  (never animate width, height, or position directly)
- The textarea must feel invisible — no box, no border, blends into the page
- script.js handles all animation logic
- style.css handles all visual design including animation keyframes

## What NOT to do

- Do not add a character counter
- Do not add share buttons
- Do not add a submit confirmation dialog
- Do not add placeholder text that feels instructional
- Do not use bright colors anywhere
- Do not add sound (v1)
- Do not save anything to localStorage or any storage
- Do not make network requests of any kind

---