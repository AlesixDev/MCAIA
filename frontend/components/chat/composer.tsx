"use client";

import { useState } from "react";

import { GenerateParams } from "@/lib/use-workspace";
import { nameFrom, promptIdeas } from "@/lib/prompts";
import { Settings, SettingsValue, defaultSettings } from "@/components/chat/settings";
import AIPromptInput from "@/components/smoothui/ai-prompt-input";

const FPS = 20;
const completions = promptIdeas.map((idea) => idea.label);

export function Composer({
  value,
  modelName,
  taken,
  onValueChange,
  disabled,
  busy,
  onGenerate,
  children,
}: {
  value: string;
  modelName: string;
  taken: string[];
  onValueChange: (value: string) => void;
  disabled: boolean;
  busy: boolean;
  onGenerate: (params: GenerateParams) => void;
  children?: React.ReactNode;
}) {
  const [settings, setSettings] = useState<SettingsValue>(defaultSettings);

  function submit(prompt: string) {
    const trimmed = prompt.trim();

    if (!trimmed || disabled) {
      return;
    }

    onGenerate({
      ...settings,
      name: settings.name.trim() || nameFrom(trimmed, taken),
      prompt: trimmed,
      style: "",
      fps: FPS,
    });
    setSettings({ ...settings, name: "" });
    onValueChange("");
  }

  return (
    <div className="w-full">
      <AIPromptInput
        className="bg-surface-sunken/90 backdrop-blur-xl"
        value={value}
        onValueChange={onValueChange}
        onSubmit={submit}
        disabled={disabled}
        state={busy ? "thinking" : "idle"}
        maxLength={800}
        completions={completions}
        placeholder={busy ? "Working on it…" : `Tell ${modelName} how to move`}
      >
        {children}
        <Settings value={settings} disabled={disabled} onChange={setSettings} />
      </AIPromptInput>
    </div>
  );
}
