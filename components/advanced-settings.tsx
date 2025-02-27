"use client";

import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { X } from "lucide-react";
import { useChat } from "./chat-provider";

// Model options with metadata
const MODEL_OPTIONS = [
  { 
    value: "anthropic/claude-3-7-sonnet-latest", 
    title: "claude-3.7-sonnet",
    provider: "anthropic"
  },
  { 
    value: "anthropic/claude-3-5-sonnet-latest", 
    title: "claude-3.5-sonnet",
    provider: "anthropic"
  },
  { 
    value: "anthropic/claude-3-5-haiku-latest", 
    title: "claude-3.5-haiku",
    provider: "anthropic"
  },
  { 
    value: "openai/gpt-4o-mini", 
    title: "gpt-4o-mini",
    provider: "openai"
  },
  { 
    value: "openai/gpt-4o", 
    title: "gpt-4o",
    provider: "openai"
  },
  { 
    value: "openai/o3-mini", 
    title: "o3-mini",
    provider: "openai"
  },
  { 
    value: "openai/o1", 
    title: "o1",
    provider: "openai"
  },
  { 
    value: "openai/o1-mini", 
    title: "o1-mini",
    provider: "openai"
  }
];

export interface Settings {
  decisionModel: string;
  maxAssetGroupsReturned: number;
  maxTagsKeptPerAsset: number;
  pitchVariations: number;
  planningModel: string;
  s3StoryboardBucket: string;
  writingModel: string;
  temperature: number;
}

interface AdvancedSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// SVG logo components
const OpenAILogo = () => (
  <svg fill="white" width="16" height="16" viewBox="0 0 24 24" role="img" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/>
  </svg>
);

const AnthropicLogo = () => (
  <svg width="16" height="16" viewBox="0 0 92.2 65" xmlns="http://www.w3.org/2000/svg">
    <path fill="white" d="M66.5,0H52.4l25.7,65h14.1L66.5,0z M25.7,0L0,65h14.4l5.3-13.6h26.9L51.8,65h14.4L40.5,0C40.5,0,25.7,0,25.7,0z M24.3,39.3l8.8-22.8l8.8,22.8H24.3z"/>
  </svg>
);

export function AdvancedSettings({ open, onOpenChange }: AdvancedSettingsProps) {
  // Get the updateConfig method from chat context
  const { updateConfig, config } = useChat();
  
  // Create a copy of initial settings to detect changes
  const initialSettingsRef = useRef<Settings | null>(null);
  
  // Initialize settings with current config or defaults
  const [settings, setSettings] = useState<Settings>({
    decisionModel: "anthropic/claude-3-7-sonnet-latest",
    maxAssetGroupsReturned: 5,
    maxTagsKeptPerAsset: 10,
    pitchVariations: 3,
    planningModel: "openai/o3-mini",
    s3StoryboardBucket: "s3:///storyboard-assets",
    writingModel: "anthropic/claude-3-7-sonnet-latest",
    temperature: 0.7,
  });
  
  // State for handling unsaved changes
  const [showUnsavedAlert, setShowUnsavedAlert] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  
  // Initialize settings when dialog opens
  useEffect(() => {
    if (open) {
      const initialSettings = config || settings;
      setSettings(initialSettings);
      initialSettingsRef.current = { ...initialSettings };
    }
  }, [open, config]);
  
  // Check if settings have changed
  const hasUnsavedChanges = () => {
    if (!initialSettingsRef.current) return false;
    
    return Object.keys(settings).some(key => {
      return settings[key as keyof Settings] !== initialSettingsRef.current?.[key as keyof Settings];
    });
  };
  
  // Handle dialog close with confirmation if needed
  const handleClose = () => {
    if (hasUnsavedChanges()) {
      setShowUnsavedAlert(true);
      setPendingClose(true);
    } else {
      onOpenChange(false);
    }
  };
  
  // Save settings
  const saveSettings = () => {
    if (updateConfig) {
      updateConfig(settings);
      initialSettingsRef.current = { ...settings };
    }
    onOpenChange(false);
  };
  
  // Handle number input change
  const handleNumberChange = (field: keyof Settings, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setSettings(prev => ({ ...prev, [field]: numValue }));
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(newOpen) => {
        if (!newOpen && hasUnsavedChanges()) {
          setShowUnsavedAlert(true);
          setPendingClose(true);
        } else if (!newOpen) {
          onOpenChange(false);
        } else {
          onOpenChange(true);
        }
      }}>
        <DialogContent className="bg-neutral-900 border border-neutral-700 shadow-xl rounded-xl max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center">
            <DialogHeader>
              <DialogTitle className="text-white text-xl">Advanced Settings</DialogTitle>
            </DialogHeader>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleClose}
              className="text-neutral-400 hover:text-white hover:bg-neutral-800"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="py-4">
            {/* Horizontal layout with two columns */}
            <div className="flex flex-row gap-6">
              {/* Model Settings Column */}
              <div className="flex-1 space-y-4 border border-neutral-700 rounded-lg p-4 bg-neutral-800/50">
                <h3 className="text-white font-medium text-left">Model Settings</h3>
                
                {/* Decision Model */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">Decision Model</Label>
                  <Select
                    value={settings.decisionModel}
                    onValueChange={(value) => setSettings({ ...settings, decisionModel: value })}
                  >
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700">
                      {MODEL_OPTIONS.map((model) => (
                        <SelectItem 
                          key={model.value} 
                          value={model.value}
                          className="text-white hover:bg-neutral-700 focus:bg-neutral-700"
                        >
                          <div className="flex items-center gap-2">
                            {model.provider === "openai" ? <OpenAILogo /> : <AnthropicLogo />}
                            <span>{model.title}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Planning Model */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">Planning Model</Label>
                  <Select
                    value={settings.planningModel}
                    onValueChange={(value) => setSettings({ ...settings, planningModel: value })}
                  >
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700">
                      {MODEL_OPTIONS.map((model) => (
                        <SelectItem 
                          key={model.value} 
                          value={model.value}
                          className="text-white hover:bg-neutral-700 focus:bg-neutral-700"
                        >
                          <div className="flex items-center gap-2">
                            {model.provider === "openai" ? <OpenAILogo /> : <AnthropicLogo />}
                            <span>{model.title}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Writing Model */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">Writing Model</Label>
                  <Select
                    value={settings.writingModel}
                    onValueChange={(value) => setSettings({ ...settings, writingModel: value })}
                  >
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700">
                      {MODEL_OPTIONS.map((model) => (
                        <SelectItem 
                          key={model.value} 
                          value={model.value}
                          className="text-white hover:bg-neutral-700 focus:bg-neutral-700"
                        >
                          <div className="flex items-center gap-2">
                            {model.provider === "openai" ? <OpenAILogo /> : <AnthropicLogo />}
                            <span>{model.title}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Temperature */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">Temperature</Label>
                  <Input
                    type="number"
                    value={settings.temperature}
                    onChange={(e) => handleNumberChange('temperature', e.target.value)}
                    min={0.1}
                    max={2.0}
                    step={0.1}
                    className="bg-neutral-800 border-neutral-700 text-white"
                  />
                </div>
              </div>
              
              {/* Asset Settings Column */}
              <div className="flex-1 space-y-4 border border-neutral-700 rounded-lg p-4 bg-neutral-800/50">
                <h3 className="text-white font-medium text-left">Asset Settings</h3>
                
                {/* Max Asset Groups Returned */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">Max Asset Groups Returned</Label>
                  <Input
                    type="number"
                    value={settings.maxAssetGroupsReturned}
                    onChange={(e) => handleNumberChange('maxAssetGroupsReturned', e.target.value)}
                    min={1}
                    max={20}
                    step={1}
                    className="bg-neutral-800 border-neutral-700 text-white"
                  />
                </div>
                
                {/* Max Tags Kept Per Asset */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">Max Tags Kept Per Asset</Label>
                  <Input
                    type="number"
                    value={settings.maxTagsKeptPerAsset}
                    onChange={(e) => handleNumberChange('maxTagsKeptPerAsset', e.target.value)}
                    min={1}
                    max={30}
                    step={1}
                    className="bg-neutral-800 border-neutral-700 text-white"
                  />
                </div>
                
                {/* Pitch Variations */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">Pitch Variations</Label>
                  <Input
                    type="number"
                    value={settings.pitchVariations}
                    onChange={(e) => handleNumberChange('pitchVariations', e.target.value)}
                    min={1}
                    max={10}
                    step={1}
                    className="bg-neutral-800 border-neutral-700 text-white"
                  />
                </div>
                
                {/* S3 Storyboard Bucket */}
                <div className="space-y-2 text-left">
                  <Label className="text-neutral-300">S3 Storyboard Bucket</Label>
                  <Input
                    value={settings.s3StoryboardBucket}
                    onChange={(e) => setSettings({ ...settings, s3StoryboardBucket: e.target.value })}
                    className="bg-neutral-800 border-neutral-700 text-white"
                    placeholder="s3:///"
                  />
                  <p className="text-xs text-neutral-400">Must start with s3:///</p>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={handleClose}
              className="bg-transparent border-neutral-600 text-neutral-300 hover:bg-neutral-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={saveSettings}
              className="bg-white text-black hover:bg-white/90"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Unsaved changes alert */}
      <AlertDialog open={showUnsavedAlert} onOpenChange={setShowUnsavedAlert}>
        <AlertDialogContent className="bg-neutral-900 border border-neutral-700 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription className="text-neutral-300">
              You have unsaved changes. Do you want to discard them?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              className="bg-transparent border-neutral-600 text-neutral-300 hover:bg-neutral-800 hover:text-white"
              onClick={() => {
                setPendingClose(false);
                setShowUnsavedAlert(false);
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={() => {
                if (pendingClose) {
                  onOpenChange(false);
                  setPendingClose(false);
                }
                setShowUnsavedAlert(false);
              }}
            >
              Discard Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}