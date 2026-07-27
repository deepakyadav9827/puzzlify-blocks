"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  musicEnabled: boolean;
  setMusicEnabled: (value: boolean) => void;

  soundEnabled: boolean;
  setSoundEnabled: (value: boolean) => void;

  vibrationEnabled: boolean;
  setVibrationEnabled: (value: boolean) => void;
}

export default function SettingsDialog({
  open,
  onOpenChange,

  musicEnabled,
  setMusicEnabled,

  soundEnabled,
  setSoundEnabled,

  vibrationEnabled,
  setVibrationEnabled,
}: SettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            ⚙️ Settings
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">

          <div className="flex items-center justify-between">
            <Label>🎵 Music</Label>
            <Switch
              checked={musicEnabled}
              onCheckedChange={setMusicEnabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>🔊 Sound Effects</Label>
            <Switch
              checked={soundEnabled}
              onCheckedChange={setSoundEnabled}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>📳 Vibration</Label>
            <Switch
              checked={vibrationEnabled}
              onCheckedChange={setVibrationEnabled}
            />
          </div>

        </div>

      </DialogContent>
    </Dialog>
  );
}