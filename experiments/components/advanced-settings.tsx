"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { AppConfig } from "@/config/app-config"

interface AdvancedSettingsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AdvancedSettings({ open, onOpenChange }: AdvancedSettingsProps) {
  const [settings, setSettings] = useState(AppConfig.defaultSettings)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Advanced Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>Maximum Pitches</Label>
            <div className="flex items-center space-x-4">
              <Slider
                value={[settings.maxPitches]}
                onValueChange={([value]) => setSettings({ ...settings, maxPitches: value })}
                max={20}
                min={1}
                step={1}
                className="flex-1"
              />
              <span className="w-12 text-right">{settings.maxPitches}</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Default Model</Label>
            <Select
              value={settings.defaultModel}
              onValueChange={(value) => setSettings({ ...settings, defaultModel: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AppConfig.models.map((model) => (
                  <SelectItem key={model} value={model}>
                    {model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Planning Model</Label>
            <Select
              value={settings.planningModel}
              onValueChange={(value) => setSettings({ ...settings, planningModel: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AppConfig.models.map((model) => (
                  <SelectItem key={model} value={model}>
                    {model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

