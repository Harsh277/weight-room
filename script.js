/**
 * Weight Room — script.js
 *
 * Handles the release interaction and all four dissolve animations.
 * Nothing is stored or transmitted. Everything lives and dies in this session.
 */

// ─── Constants ────────────────────────────────────────────────────────────────

const DISSOLVE_MODES = ['fade', 'drift', 'rain', 'disintegrate'];

// How long each dissolve animation runs (ms). Tokens stagger within this window.
const DISSOLVE_DURATION_MS = 2800;

// Gap between stagger start times per token (ms)
const STAGGER_STEP_MS = 18;

// Maximum stagger delay so very long texts don't take forever
const MAX_STAGGER_MS = 600;

// Post-dissolve messages — one chosen at random each time
const RELEASE_MESSAGES = [
  'you can put it down now.',
  "it doesn't have to follow you anymore.",
  "you've been carrying this long enough.",
  "it's safe here. you can let it go.",
  "that's enough for today.",
  'you said it. that was brave.',
  "it doesn't need to live in you anymore.",
];

// How long the release message stays visible (ms)
const MESSAGE_VISIBLE_MS = 3200;

// How long the message fades in/out (driven by CSS transition: 1s)
const MESSAGE_FADE_MS = 1000;

// ─── DOM refs ─────────────────────────────────────────────────────────────────

const promptEl = document.querySelector('.prompt');
const entryEl = document.getElementById('entry');
const releaseBtnEl = document.getElementById('release-btn');
const stageEl = document.getElementById('dissolve-stage');
const afterMessageEl = document.getElementById('after-message');
const containerEl = document.querySelector('.container');
const fieldEl = document.querySelector('.field');

// ─── Session state ────────────────────────────────────────────────────────────

/** Dissolve mode chosen once per page load, stays fixed for the session. */
const sessionMode = DISSOLVE_MODES[Math.floor(Math.random() * DISSOLVE_MODES.length)];

/** Whether a dissolve is currently running. */
let isReleasing = false;

/** Whether the page is in the post-dissolve silence, waiting to reset. */
let awaitingReset = false;

/** Index of the last release message shown, to avoid immediate repeats. */
let lastMessageIndex = -1;

/** Timeout ID for auto-reset after dissolve. */
let autoResetTimeoutId = null;

// ─── Utility helpers ──────────────────────────────────────────────────────────

/**
 * Returns a random float between min (inclusive) and max (exclusive).
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randBetween(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Clamps a value between lo and hi.
 * @param {number} val
 * @param {number} lo
 * @param {number} hi
 * @returns {number}
 */
function clamp(val, lo, hi) {
  return Math.min(hi, Math.max(lo, val));
}

/**
 * Returns a promise that resolves after `ms` milliseconds.
 * @param {number} ms
 * @returns {Promise<void>}
 */
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Token creation ───────────────────────────────────────────────────────────

/**
 * Splits text into an array of character tokens (preserving spaces as-is)
 * and maps each to its approximate screen position by measuring the textarea's
 * rendered text layout.
 *
 * Because we can't easily walk a textarea's layout, we render the text into a
 * hidden mirror div that matches the textarea's exact styles, then measure each
 * character's bounding rect.
 *
 * @param {string} text
 * @returns {{ char: string, x: number, y: number, fontSize: number }[]}
 */
function measureTokens(text) {
  // Build a mirror element that perfectly replicates the textarea's layout.
  const mirror = document.createElement('div');
  const entryStyle = window.getComputedStyle(entryEl);
  const entryRect = entryEl.getBoundingClientRect();

  // The mirror sits at the exact same viewport position as the textarea.
  // Its top is offset upward by entryEl.scrollTop so that the span rects
  // land at the same screen coordinates as the visible glyphs.
  const scrollTop = entryEl.scrollTop;

  Object.assign(mirror.style, {
    position: 'fixed',
    top: `${entryRect.top - scrollTop}px`,
    left: `${entryRect.left}px`,
    width: `${entryRect.width}px`,
    height: 'auto',
    overflow: 'visible',
    visibility: 'hidden',
    pointerEvents: 'none',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    fontFamily: entryStyle.fontFamily,
    fontSize: entryStyle.fontSize,
    fontWeight: entryStyle.fontWeight,
    lineHeight: entryStyle.lineHeight,
    letterSpacing: entryStyle.letterSpacing,
    textAlign: entryStyle.textAlign,
    padding: entryStyle.padding,
    margin: '0',
    border: 'none',
    boxSizing: entryStyle.boxSizing,
    zIndex: '-1',
  });

  document.body.appendChild(mirror);

  const fontSize = parseFloat(entryStyle.fontSize);
  const tokens = [];

  // Wrap every character in a <span> so we can measure its rect.
  const chars = Array.from(text);
  const spanHtml = chars
    .map(ch => `<span>${ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch}</span>`)
    .join('');
  mirror.innerHTML = spanHtml;

  // Viewport bounds — only keep tokens the user can actually see
  const vpTop = entryRect.top;
  const vpBottom = entryRect.bottom;

  mirror.querySelectorAll('span').forEach((span, i) => {
    const rect = span.getBoundingClientRect();
    if (rect.width === 0 && chars[i] === '\n') return; // newline glyphs have no width
    // Skip characters scrolled out of the visible textarea area
    if (rect.bottom < vpTop || rect.top > vpBottom) return;
    tokens.push({
      char: chars[i],
      x: rect.left,
      y: rect.top,
      fontSize,
    });
  });

  document.body.removeChild(mirror);
  return tokens;
}

// ─── Dissolve modes ───────────────────────────────────────────────────────────

/**
 * Assigns mode-specific CSS custom properties to a token <span> element.
 * The keyframe animations in style.css read these properties.
 *
 * @param {HTMLElement} el - The token span.
 * @param {string} mode - One of DISSOLVE_MODES.
 * @param {number} index - Token index (for seeding variation).
 */
function applyModeStyle(el, mode, index) {
  const dur = randBetween(
    DISSOLVE_DURATION_MS * 0.75,
    DISSOLVE_DURATION_MS * 1.25
  );

  el.style.setProperty('--dur', `${dur}ms`);

  if (mode === 'rain') {
    const tilt = randBetween(-18, 18);
    el.style.setProperty('--tilt', `${tilt}deg`);
  }

  if (mode === 'disintegrate') {
    // Scatter direction: radiate outward from roughly the center of the screen
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const elX = parseFloat(el.style.left);
    const elY = parseFloat(el.style.top);
    const angle = Math.atan2(elY - cy, elX - cx);
    const distance = randBetween(60, 220);
    const tx = Math.cos(angle) * distance + randBetween(-30, 30);
    const ty = Math.sin(angle) * distance + randBetween(-30, 30);
    el.style.setProperty('--tx', `${tx}px`);
    el.style.setProperty('--ty', `${ty}px`);
  }
}

// ─── Main dissolve orchestration ──────────────────────────────────────────────

/**
 * Runs the full dissolve sequence for the given text string.
 *
 * 1. Measure token positions.
 * 2. Hide the writing UI.
 * 3. Stamp token spans onto the dissolve stage.
 * 4. Trigger staggered animations.
 * 5. Show the after-message.
 * 6. Reset to silence.
 *
 * @param {string} text
 * @returns {Promise<void>}
 */
async function runDissolve(text) {
  const mode = sessionMode;

  // Measure positions before hiding anything
  const tokens = measureTokens(text);

  // Enable fade transitions on the UI elements for both directions
  promptEl.classList.add('fading');
  fieldEl.classList.add('fading');
  releaseBtnEl.classList.add('fading');

  // Hide the writing UI
  containerEl.classList.add('releasing');
  releaseBtnEl.disabled = true;

  // Clear stage and set mode class
  stageEl.innerHTML = '';
  stageEl.className = `dissolve-stage mode-${mode}`;

  // Stamp token spans — skip pure whitespace-only characters that have no
  // visual presence (newlines, spaces that collapsed into nothing)
  tokens.forEach((token, i) => {
    if (token.char === '\n' || token.char === '\r') return;

    const span = document.createElement('span');
    span.className = 'token';
    span.textContent = token.char;
    span.style.left = `${token.x}px`;
    span.style.top = `${token.y}px`;
    span.style.fontSize = `${token.fontSize}px`;

    // Stagger: delay increases with index, capped at MAX_STAGGER_MS
    const delay = clamp(i * STAGGER_STEP_MS, 0, MAX_STAGGER_MS);
    span.style.animationDelay = `${delay}ms`;

    applyModeStyle(span, mode, i);
    stageEl.appendChild(span);
  });

  // Wait for the longest possible animation to finish
  const totalAnimationMs = DISSOLVE_DURATION_MS * 1.25 + MAX_STAGGER_MS + 200;
  await wait(totalAnimationMs);

  // Clear stage
  stageEl.innerHTML = '';
  stageEl.className = 'dissolve-stage';

  // Pick a message that wasn't the last one shown
  let msgIndex;
  do {
    msgIndex = Math.floor(Math.random() * RELEASE_MESSAGES.length);
  } while (msgIndex === lastMessageIndex && RELEASE_MESSAGES.length > 1);
  lastMessageIndex = msgIndex;
  afterMessageEl.textContent = RELEASE_MESSAGES[msgIndex];

  // Show after-message (CSS transition handles the fade-in)
  afterMessageEl.classList.add('visible');
  await wait(MESSAGE_VISIBLE_MS);

  // Fade out the message
  afterMessageEl.classList.remove('visible');
  await wait(MESSAGE_FADE_MS);

  // ── Silence — auto-reset after a brief pause, or click to reset immediately ──
  isReleasing = false;
  awaitingReset = true;
  autoResetTimeoutId = setTimeout(() => {
    if (awaitingReset) resetToSilence();
  }, 1500);
}

/**
 * Resets the page to its original empty state.
 * Called after the post-dissolve silence (auto or click).
 */
function resetToSilence() {
  if (!awaitingReset) return;
  awaitingReset = false;
  clearTimeout(autoResetTimeoutId);
  autoResetTimeoutId = null;

  entryEl.value = '';
  entryEl.style.height = '';
  fieldEl.classList.remove('has-text');

  containerEl.classList.remove('releasing');
  releaseBtnEl.disabled = false;

  entryEl.focus({ preventScroll: true });
}

// ─── Event handling ───────────────────────────────────────────────────────────

/**
 * Initiates the release sequence.
 */
function handleRelease() {
  if (isReleasing || awaitingReset) return;

  const text = entryEl.value;
  if (!text.trim()) return; // nothing to release

  isReleasing = true;
  runDissolve(text).catch(err => {
    // Should never happen, but fail gracefully
    console.error('[weight-room] dissolve failed', err);
    isReleasing = false;
    containerEl.classList.remove('releasing');
    releaseBtnEl.disabled = false;
  });
}

releaseBtnEl.addEventListener('click', handleRelease);

// Enter alone triggers release; Shift+Enter inserts a newline
entryEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleRelease();
  }
});

// Toggle the pulsing-underline invitation and auto-grow the textarea
entryEl.addEventListener('input', () => {
  fieldEl.classList.toggle('has-text', entryEl.value.length > 0);
  entryEl.style.height = 'auto';
  entryEl.style.height = `${entryEl.scrollHeight}px`;
});

// Clicking anywhere during post-dissolve silence resets the page immediately
document.addEventListener('click', () => {
  if (awaitingReset) {
    clearTimeout(autoResetTimeoutId);
    resetToSilence();
  }
});
