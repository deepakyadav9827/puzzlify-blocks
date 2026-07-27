let buttonAudio: HTMLAudioElement | null = null;
let levelCompleteAudio: HTMLAudioElement | null = null;
let gameOverAudio: HTMLAudioElement | null = null;
let lineClearAudio: HTMLAudioElement | null = null;
let doubleLineAudio: HTMLAudioElement | null = null;
let tripleLineAudio: HTMLAudioElement | null = null;
let soundEnabled = true;

export function initializeSounds() {
  if (typeof window === "undefined") return;

  if (!buttonAudio) {
    buttonAudio = new Audio("/music/button.mp3");
    buttonAudio.preload = "auto";
    buttonAudio.volume = 0.6;
  }
  if (!levelCompleteAudio) {
  levelCompleteAudio = new Audio("/music/level-complete.mp3");
  levelCompleteAudio.preload = "auto";
  levelCompleteAudio.volume = 0.7;
}

if (!gameOverAudio) {
  gameOverAudio = new Audio("/music/game-over.mp3");
  gameOverAudio.preload = "auto";
  gameOverAudio.volume = 0.7;
}

if (!lineClearAudio) {
  lineClearAudio = new Audio("/music/line-clear.mp3");
  lineClearAudio.preload = "auto";
  lineClearAudio.volume = 0.7;
}

if (!doubleLineAudio) {
  doubleLineAudio = new Audio("/music/double-line.mp3");
  doubleLineAudio.preload = "auto";
  doubleLineAudio.volume = 0.7;
}

if (!tripleLineAudio) {
  tripleLineAudio = new Audio("/music/triple-line.mp3");
  tripleLineAudio.preload = "auto";
  tripleLineAudio.volume = 0.7;
}

}

export function playButtonSound() {
  if (!soundEnabled) return;
  if (!buttonAudio) return;

  buttonAudio.currentTime = 0;
  buttonAudio.play().catch(() => {});
}
export function playLevelCompleteSound() {
  if (!soundEnabled) return;
  if (!levelCompleteAudio) return;

  levelCompleteAudio.currentTime = 0;
  levelCompleteAudio.play().catch(() => {});
}

export function playGameOverSound() {
  if (!soundEnabled) return;
  if (!gameOverAudio) return;

  gameOverAudio.currentTime = 0;
  gameOverAudio.play().catch(() => {});
}

export function playLineClearSound() {
  if (!soundEnabled) return;
  if (!lineClearAudio) return;

  lineClearAudio.currentTime = 0;
  lineClearAudio.play().catch(() => {});
}

export function playDoubleLineSound() {
  if (!soundEnabled) return;
  if (!doubleLineAudio) return;

  doubleLineAudio.currentTime = 0;
  doubleLineAudio.play().catch(() => {});
}

export function playTripleLineSound() {
  if (!soundEnabled) return;
  if (!tripleLineAudio) return;

  tripleLineAudio.currentTime = 0;
  tripleLineAudio.play().catch(() => {});
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}