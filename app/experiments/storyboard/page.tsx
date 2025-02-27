"use client"

import { useEffect, useState } from "react";
import { AlphaWarning } from "@/components/alpha-warning";
import { ChatInterface } from "@/components/chat-interface";
import { ChatProvider } from "@/components/chat-provider";

export default function StoryboardPage() {
  console.debug("[StoryboardPage] Render started");
  const [showWarning, setShowWarning] = useState(true);

  useEffect(() => {
    console.debug("[StoryboardPage] useEffect: Checking localStorage for alpha warning");
    const hasSeenWarning = localStorage.getItem("hasSeenAlphaWarning");
    console.debug("[StoryboardPage] hasSeenAlphaWarning:", hasSeenWarning);
    if (hasSeenWarning) {
      setShowWarning(false);
    }
  }, []);

  const handleWarningClose = () => {
    console.debug("[StoryboardPage] handleWarningClose triggered");
    localStorage.setItem("hasSeenAlphaWarning", "true");
    setShowWarning(false);
  };

  console.debug("[StoryboardPage] Render complete, returning component tree");
  return (
    <>
      <AlphaWarning open={showWarning} onOpenChange={handleWarningClose} />
      {/* In development StrictMode, the provider may mount twice. In production this will be stable. */}
      <ChatProvider>
        <ChatInterface />
      </ChatProvider>
    </>
  );
}
