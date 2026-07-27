"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

type AudioContextType = {
  musicEnabled: boolean;
  setMusicEnabled: (value: boolean) => void;

  soundEnabled: boolean;
  setSoundEnabled: (value: boolean) => void;

  vibrationEnabled: boolean;
  setVibrationEnabled: (value: boolean) => void;
};

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  useEffect(() => {
    const music = localStorage.getItem("musicEnabled");
    const sound = localStorage.getItem("soundEnabled");
    const vibration = localStorage.getItem("vibrationEnabled");

    if (music !== null) setMusicEnabled(music === "true");
    if (sound !== null) setSoundEnabled(sound === "true");
    if (vibration !== null) setVibrationEnabled(vibration === "true");
  }, []);

  useEffect(() => {
    localStorage.setItem("musicEnabled", String(musicEnabled));
  }, [musicEnabled]);

  useEffect(() => {
    localStorage.setItem("soundEnabled", String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem("vibrationEnabled", String(vibrationEnabled));
  }, [vibrationEnabled]);

  return (
    <AudioContext.Provider
      value={{
        musicEnabled,
        setMusicEnabled,

        soundEnabled,
        setSoundEnabled,

        vibrationEnabled,
        setVibrationEnabled,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudioSettings() {
  const context = useContext(AudioContext);

  if (!context) {
    throw new Error("useAudioSettings must be used inside AudioProvider");
  }

  return context;
}