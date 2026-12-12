// Small original sound effects synthesized with the Web Audio API.
// No external audio files, music tracks, or third-party audio assets are loaded.
let audioContext = null;
let enabled = true;
let volume = 0.55;
let controlsReady = false;

try {
  enabled = localStorage.getItem("edugh-sound-enabled") !== "false";
  const savedVolume = Number(localStorage.getItem("edugh-sound-volume"));
  if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 1) volume = savedVolume;
} catch (_) {}

function getAudioContext() {
  if (!audioContext) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    audioContext = new Context();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function tone(frequency, duration, options = {}) {
  const context = getAudioContext();
  if (!context || !enabled || volume <= 0) return;
  const start = context.currentTime + (options.delay || 0);
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const peak = Math.max(0.0001, (options.gain ?? 0.075) * volume);
  oscillator.type = options.wave || "sine";
  oscillator.frequency.setValueAtTime(Math.max(30, frequency), start);
  if (options.slideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, options.slideTo), start + duration);
  }
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.012, duration * 0.25));
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playSfx(name = "tap") {
  if (!enabled || volume <= 0) return;
  const patterns = {
    tap() {
      tone(720, 0.045, { gain: 0.035, slideTo: 510 });
    },
    select() {
      tone(580, 0.075, { gain: 0.055, wave: "triangle", slideTo: 760 });
    },
    flip() {
      tone(310, 0.07, { gain: 0.05, wave: "triangle", slideTo: 610 });
      tone(860, 0.045, { gain: 0.025, delay: 0.035 });
    },
    correct() {
      tone(523.25, 0.12, { gain: 0.07 });
      tone(659.25, 0.13, { gain: 0.07, delay: 0.1 });
      tone(783.99, 0.2, { gain: 0.075, delay: 0.2 });
    },
    incorrect() {
      tone(300, 0.16, { gain: 0.06, wave: "triangle", slideTo: 190 });
      tone(220, 0.13, { gain: 0.045, delay: 0.11, slideTo: 165 });
    },
    spin() {
      [740, 660, 820, 610, 760, 540, 700, 920].forEach((frequency, index) => {
        tone(frequency, 0.055, { gain: 0.028, wave: "square", delay: index * 0.105 });
      });
    },
    wheelStop() {
      tone(880, 0.12, { gain: 0.06 });
      tone(1174.66, 0.16, { gain: 0.055, delay: 0.09 });
      tone(1567.98, 0.22, { gain: 0.05, delay: 0.18 });
    },
    jump() {
      tone(180, 0.18, { gain: 0.065, wave: "triangle", slideTo: 540 });
      tone(720, 0.055, { gain: 0.018, delay: 0.08 });
    },
    lane() {
      tone(250, 0.055, { gain: 0.04, wave: "triangle", slideTo: 330 });
    },
    gate() {
      tone(392, 0.18, { gain: 0.065, delay: 0 });
      tone(523.25, 0.18, { gain: 0.065, delay: 0.11 });
      tone(659.25, 0.24, { gain: 0.07, delay: 0.22 });
    },
    gateOpen() {
      tone(523.25, 0.11, { gain: 0.055 });
      tone(783.99, 0.14, { gain: 0.06, delay: 0.09 });
      tone(1046.5, 0.23, { gain: 0.065, delay: 0.18 });
    },
    finish() {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        tone(frequency, 0.28, { gain: 0.065, delay: index * 0.12 });
      });
    }
  };
  const pattern = patterns[name];
  if (pattern) pattern();
}

export function initSoundControls() {
  if (controlsReady) return;
  controlsReady = true;
  const header = document.querySelector(".game-header");
  if (header) {
    const tools = document.createElement("div");
    tools.className = "sound-tools";
    tools.innerHTML =
      '<button type="button" class="sound-toggle" id="soundToggle" aria-pressed="' + String(enabled) + '">' +
        (enabled ? "🔊 Âm thanh" : "🔇 Đã tắt tiếng") +
      '</button>' +
      '<label class="sound-volume"><span>ÂM LƯỢNG</span>' +
        '<input id="soundVolume" type="range" min="0" max="100" step="5" value="' + Math.round(volume * 100) + '" aria-label="Điều chỉnh âm lượng">' +
      '</label>';
    header.appendChild(tools);

    const toggle = tools.querySelector("#soundToggle");
    const slider = tools.querySelector("#soundVolume");
    toggle.addEventListener("click", () => {
      enabled = !enabled;
      try { localStorage.setItem("edugh-sound-enabled", String(enabled)); } catch (_) {}
      toggle.textContent = enabled ? "🔊 Âm thanh" : "🔇 Đã tắt tiếng";
      toggle.setAttribute("aria-pressed", String(enabled));
      if (enabled) {
        getAudioContext();
        playSfx("select");
      }
    });
    slider.addEventListener("input", () => {
      volume = Number(slider.value) / 100;
      try { localStorage.setItem("edugh-sound-volume", String(volume)); } catch (_) {}
      if (volume > 0 && enabled) getAudioContext();
    });
  }

  // Standard interface taps. Game-specific controls are handled by their own sound cues.
  document.addEventListener("click", event => {
    const target = event.target.closest("button, a");
    if (!target) return;
    if (target.id === "soundToggle" || target.id === "soundVolume") return;
    if (target.matches(".answer-choice, .memory-tile, .runner-control")) return;
    if (target.dataset.sfx) {
      playSfx(target.dataset.sfx);
      return;
    }
    if (target.tagName === "BUTTON") playSfx("tap");
  });
}
