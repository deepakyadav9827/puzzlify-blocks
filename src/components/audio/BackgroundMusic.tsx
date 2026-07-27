"use client";
import { App } from "@capacitor/app";
import { useEffect, useRef } from "react";
import { initializeSounds } from "./SoundManager";
import { useAudioSettings } from "./AudioContext";

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { musicEnabled } = useAudioSettings();

  useEffect(() => {
    initializeSounds();
    const audio = new Audio("/music/background.mp3");

    audio.loop = true;
    audio.volume = 0.25;
    audio.preload = "auto";

    audioRef.current = audio;

    const startMusic = async () => {
  if (!musicEnabled) {
    window.removeEventListener("pointerdown", startMusic);
    return;
  }

  try {
    await audio.play();
  } catch (err) {
    console.log("Autoplay blocked until user interaction.");
  }

  window.removeEventListener("pointerdown", startMusic);
};

    window.addEventListener("pointerdown", startMusic);
    const handleVisibilityChange = () => {
  if (!audioRef.current) return;

  if (document.hidden) {
    audioRef.current.pause();
  } else if (musicEnabled) {
    audioRef.current.play().catch(() => {});
  }
};

document.addEventListener("visibilitychange", handleVisibilityChange);
let appStateListener: any;

App.addListener("appStateChange", ({ isActive }) => {
  if (!audioRef.current) return;

  if (isActive) {
    if (musicEnabled) {
      audioRef.current.play().catch(() => {});
    }
  } else {
    audioRef.current.pause();
  }
}).then(listener => {
  appStateListener = listener;
});

    return () => {
  document.removeEventListener(
    "visibilitychange",
    handleVisibilityChange
  );

  window.removeEventListener("pointerdown", startMusic);

  appStateListener.remove();

  audio.pause();
  audio.currentTime = 0;
};
  }, []);

  useEffect(() => {
  if (!audioRef.current) return;

  if (musicEnabled) {
    audioRef.current.play().catch(() => {});
  } else {
    audioRef.current.pause();
  }
}, [musicEnabled]);

  return null;
}