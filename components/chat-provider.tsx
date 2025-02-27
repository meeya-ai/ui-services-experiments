"use client";
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useRef } from "react";
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from "@/contexts/AuthContext";
import {
    streamChat,
    createThread,
    getThreadHistory,
    Message,
    WidgetContent,
    GameStyle,
    StreamConfig,
    Artifact
} from "@/lib/langgraph-client";

export type { Message, WidgetContent, GameStyle, StreamConfig, Artifact };
export type { Field, Phase } from "@/lib/langgraph-client";

// Define settings type
export interface Settings extends StreamConfig {
    decisionModel: string;
    maxAssetGroupsReturned: number;
    maxTagsKeptPerAsset: number;
    pitchVariations: number;
    planningModel: string;
    s3StoryboardBucket: string;
    writingModel: string;
    temperature: number;
}

// Enhanced context type (with extra debugging setters)
interface ChatContextType {
    messages: Message[];
    threadId: string | null;
    isStreaming: boolean;
    isLoadingHistory: boolean;
    currentWidget: WidgetContent | null;
    config: Settings;
    artifacts: Artifact[];
    sendMessage: ({ prompt, gameStyle }: { prompt: string; gameStyle: string }) => Promise<void>;
    loadChatHistory: (threadId: string) => Promise<void>;
    updateConfig: (settings: Settings) => void;
    // Debug helpers
    setMessages?: React.Dispatch<React.SetStateAction<Message[]>>;
    setCurrentWidget?: React.Dispatch<React.SetStateAction<WidgetContent | null>>;
    setIsStreaming?: React.Dispatch<React.SetStateAction<boolean>>;
    setArtifacts?: React.Dispatch<React.SetStateAction<Artifact[]>>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// Default settings
const defaultSettings: Settings = {
    decisionModel: "anthropic/claude-3-7-sonnet-latest",
    maxAssetGroupsReturned: 5,
    maxTagsKeptPerAsset: 10,
    pitchVariations: 3,
    planningModel: "openai/o3-mini",
    s3StoryboardBucket: "s3:///storyboard-assets",
    writingModel: "anthropic/claude-3-7-sonnet-latest",
    temperature: 0.7,
};

export const ChatProvider = ({
    children,
    initialThreadId
}: {
    children: ReactNode;
    initialThreadId?: string;
}) => {
    console.log("[ChatProvider] INIT");
    const [messages, setMessages] = useState<Message[]>([]);
    const [threadId, setThreadId] = useState<string | null>(initialThreadId || null);
    const [isStreaming, setIsStreaming] = useState(false);
    const [currentWidget, setCurrentWidget] = useState<WidgetContent | null>(null);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [config, setConfig] = useState<Settings>(defaultSettings);
    const [artifacts, setArtifacts] = useState<Artifact[]>([]);

    // Use refs to avoid stale closures in async code
    const messagesRef = useRef(messages);
    const widgetRef = useRef(currentWidget);
    const artifactsRef = useRef(artifacts);
    const { user } = useAuth();

    // Keep refs updated with latest state
    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    useEffect(() => {
        widgetRef.current = currentWidget;
    }, [currentWidget]);

    useEffect(() => {
        artifactsRef.current = artifacts;
    }, [artifacts]);

    useEffect(() => {
        console.log("[ChatProvider] STATE CHANGE:",
            "Messages count:", messages.length,
            "ThreadId:", threadId,
            "IsStreaming:", isStreaming,
            "CurrentWidget:", currentWidget,
            "Widget phases count:", currentWidget?.phases?.length || 0,
            "Artifacts count:", artifacts.length
        );
    }, [messages, threadId, isStreaming, currentWidget, artifacts]);

    const updateConfig = useCallback((newConfig: Settings) => {
        console.log("[ChatProvider] Updating config:", newConfig);
        setConfig(newConfig);
    }, []);

    const initializeThread = useCallback(async () => {
        console.log("[ChatProvider] initializeThread called. Current threadId:", threadId);
        if (!threadId) {
            try {
                console.log("[ChatProvider] Creating new thread");
                const result = await createThread();
                console.log("[ChatProvider] Thread creation result:", result);
                if (result.success && result.thread_id) {
                    console.log("[ChatProvider] New threadId received:", result.thread_id);
                    setThreadId(result.thread_id);
                    return result.thread_id;
                } else {
                    console.error("[ChatProvider] Error creating thread:", result.error);
                    return null;
                }
            } catch (error) {
                console.error("[ChatProvider] Exception creating thread:", error);
                return null;
            }
        }
        return threadId;
    }, [threadId]);

    // Simplified widget update function
    const updateCurrentWidget = useCallback((widget: WidgetContent | null) => {
        console.log("[ChatProvider] updateCurrentWidget called with:", widget);
        // Clone the widget to avoid mutation issues
        const clonedWidget = widget ? JSON.parse(JSON.stringify(widget)) : null;
        setCurrentWidget(clonedWidget);
    }, []);

    // Artifact update function
    const updateArtifacts = useCallback((newArtifacts: Artifact[]) => {
        console.log("[ChatProvider] updateArtifacts called with:", newArtifacts);
        // Clone the artifacts to avoid mutation issues
        const clonedArtifacts = newArtifacts ? JSON.parse(JSON.stringify(newArtifacts)) : [];
        setArtifacts(clonedArtifacts);
    }, []);

    const sendMessage = useCallback(async ({ prompt, gameStyle }: { prompt: string; gameStyle: string }) => {
        console.log("[ChatProvider] sendMessage called with prompt:", prompt, "and gameStyle:", gameStyle);
        const currentThreadId = await initializeThread();
        console.log("[ChatProvider] Thread ID for this message:", currentThreadId);

        if (!currentThreadId) {
            console.error("[ChatProvider] Failed to create/retrieve thread ID");
            return;
        }

        const requestId = uuidv4();
        console.log("[ChatProvider] Generated requestId:", requestId);

        // Add user message to messages
        setMessages(prev => {
            const newMessages = [
                ...prev,
                { type: "user", content: { prompt, gameStyle, requestId }, threadId: currentThreadId }
            ];
            console.log("[ChatProvider] Updated messages array:", newMessages);
            return newMessages;
        });

        // Set streaming state
        console.log("[ChatProvider] Setting isStreaming to true");
        setIsStreaming(true);

        // Initialize widget
        const initialWidget: WidgetContent = { title: "Response", phases: [], requestId };
        console.log("[ChatProvider] Setting initial widget:", initialWidget);
        updateCurrentWidget(initialWidget);

        // Clear artifacts for new message
        console.log("[ChatProvider] Clearing artifacts for new message");
        setArtifacts([]);

        try {
            console.log("[ChatProvider] Calling streamChat with requestId:", requestId);
            await streamChat({
                prompt,
                gameStyle,
                threadId: currentThreadId,
                requestId,
                config,
                debug: true,
                onEvent: (event) => {
                    console.log("[ChatProvider] STREAM EVENT RECEIVED:", event);
                    // Events are handled by the streamChat function internally
                },
                onWidgetUpdate: (widget) => {
                    console.log("[ChatProvider] WIDGET UPDATE CALLBACK triggered with widget:", widget);
                    if (widget) {
                        const updatedWidget = { ...widget, requestId };
                        console.log("[ChatProvider] Setting widget directly via callback:", updatedWidget);
                        updateCurrentWidget(updatedWidget);
                    } else {
                        console.warn("[ChatProvider] Received null/undefined widget in update callback");
                    }
                },
                onArtifactUpdate: (newArtifacts) => {
                    console.log("[ChatProvider] ARTIFACT UPDATE CALLBACK triggered with artifacts:", newArtifacts);
                    if (newArtifacts && newArtifacts.length > 0) {
                        console.log("[ChatProvider] Setting artifacts directly via callback:", newArtifacts);
                        updateArtifacts(newArtifacts);
                    } else {
                        console.warn("[ChatProvider] Received empty/undefined artifacts in update callback");
                    }
                },
                onError: (error) => {
                    console.error("[ChatProvider] STREAM ERROR:", error);
                    // Handle error in widget
                    if (widgetRef.current) {
                        const currentWidget = widgetRef.current;
                        console.log("[ChatProvider] Current widget before error:", currentWidget);

                        const updatedWidget = JSON.parse(JSON.stringify(currentWidget));
                        const phases = updatedWidget.phases || [];

                        if (phases.length > 0) {
                            // Update the last phase with error status
                            const lastPhaseIndex = phases.length - 1;
                            phases[lastPhaseIndex] = {
                                ...phases[lastPhaseIndex],
                                status: "failed",
                                error_message: error.message || "An error occurred"
                            };
                        } else {
                            // Add an error phase if no phases exist
                            phases.push({
                                name: "Error",
                                status: "failed",
                                fields: [],
                                timestamp: new Date().toISOString(),
                                error_message: error.message || "An error occurred"
                            });
                        }

                        updatedWidget.phases = phases;
                        console.log("[ChatProvider] Updated widget with error:", updatedWidget);
                        updateCurrentWidget(updatedWidget);
                    }

                    console.log("[ChatProvider] Setting isStreaming to false due to error");
                    setIsStreaming(false);

                    // Add the error widget to messages
                    setTimeout(() => {
                        console.log("[ChatProvider] Adding final errored widget to messages");
                        setMessages(prev => {
                            const currentMessages = [...prev];
                            const widgetAlreadyAdded = currentMessages.some(
                                msg => msg.type === "assistant" && msg.content?.requestId === requestId
                            );

                            console.log("[ChatProvider] Widget already added to messages:", widgetAlreadyAdded);
                            if (widgetAlreadyAdded || !widgetRef.current) {
                                console.log("[ChatProvider] Not adding widget to messages");
                                return currentMessages;
                            }

                            const newMessages = [
                                ...currentMessages,
                                { type: "assistant", content: widgetRef.current, threadId: currentThreadId }
                            ];

                            console.log("[ChatProvider] Updated messages with errored widget:", newMessages);
                            return newMessages;
                        });
                    }, 100);
                },
                onComplete: () => {
                    console.log("[ChatProvider] STREAM COMPLETE callback triggered");

                    // Mark all in-progress phases as complete
                    if (widgetRef.current) {
                        const currentWidget = widgetRef.current;
                        console.log("[ChatProvider] Current widget before completion:", currentWidget);

                        const updatedWidget = JSON.parse(JSON.stringify(currentWidget));

                        if (updatedWidget.phases && updatedWidget.phases.length > 0) {
                            updatedWidget.phases = updatedWidget.phases.map(phase =>
                                phase.status === "in_progress" ? { ...phase, status: "complete" } : phase
                            );

                            console.log("[ChatProvider] Final completed widget:", updatedWidget);
                            updateCurrentWidget(updatedWidget);
                        }
                    }

                    console.log("[ChatProvider] Setting isStreaming to false on completion");
                    setIsStreaming(false);

                    // Add the final widget to messages
                    setTimeout(() => {
                        console.log("[ChatProvider] Adding final widget to messages");
                        setMessages(prev => {
                            const currentMessages = [...prev];
                            const widgetAlreadyAdded = currentMessages.some(
                                msg => msg.type === "assistant" && msg.content?.requestId === requestId
                            );

                            console.log("[ChatProvider] Widget already added to messages:", widgetAlreadyAdded);
                            if (widgetAlreadyAdded || !widgetRef.current) {
                                console.log("[ChatProvider] Not adding widget to messages");
                                return currentMessages;
                            }

                            const newMessages = [
                                ...currentMessages,
                                { type: "assistant", content: widgetRef.current, threadId: currentThreadId }
                            ];

                            console.log("[ChatProvider] Updated messages with final widget:", newMessages);
                            return newMessages;
                        });
                    }, 100);
                }
            });

            console.log("[ChatProvider] streamChat completed successfully");
        } catch (error) {
            console.error("[ChatProvider] Error in sendMessage:", error);
            setIsStreaming(false);
        }
    }, [initializeThread, config, updateCurrentWidget, updateArtifacts]);

    const loadChatHistory = useCallback(async (threadIdToLoad: string) => {
        console.log("[ChatProvider] loadChatHistory called for threadId:", threadIdToLoad);
        if (!threadIdToLoad) {
            console.warn("[ChatProvider] No threadId provided for history loading");
            return;
        }

        setIsLoadingHistory(true);

        try {
            console.log("[ChatProvider] Fetching thread history for:", threadIdToLoad);
            const result = await getThreadHistory(threadIdToLoad);
            console.log("[ChatProvider] History fetch result:", result);

            if (!result.success) {
                throw new Error(result.error || "Failed to load thread history");
            }

            const historyData = result.data;
            console.log("[ChatProvider] Raw history data received:", historyData);

            if (historyData && Array.isArray(historyData)) {
                const processedMessages: Message[] = [];
                const extractedArtifacts: Artifact[] = [];

                historyData.forEach((item: any, index: number) => {
                    console.log(`[ChatProvider] Processing history item ${index}:`, item);

                    if (item.type === 'human') {
                        try {
                            console.log("[ChatProvider] Processing human message");
                            const content = typeof item.content === 'string' ? JSON.parse(item.content) : item.content;

                            if (!content.requestId) {
                                content.requestId = `history-${uuidv4().slice(0, 8)}`;
                                console.log("[ChatProvider] Generated requestId for human message:", content.requestId);
                            }

                            processedMessages.push({ type: 'user', content, threadId: threadIdToLoad });
                        } catch (e) {
                            console.error("[ChatProvider] Error parsing human message:", e);
                            processedMessages.push({
                                type: 'user',
                                content: { prompt: item.content, gameStyle: 'unknown', requestId: `history-${uuidv4().slice(0, 8)}` },
                                threadId: threadIdToLoad
                            });
                        }
                    } else if (item.type === 'ai' || item.type === 'assistant') {
                        console.log("[ChatProvider] Processing assistant message");
                        let content = item.content || {};

                        // Ensure content is properly structured
                        if (typeof content === 'string') {
                            try {
                                content = JSON.parse(content);
                            } catch (e) {
                                console.error("[ChatProvider] Error parsing assistant content:", e);
                                content = { text: content };
                            }
                        }

                        // Ensure widget structure is correct
                        if (content && !content.phases) {
                            content.phases = [];
                        }

                        if (!content.requestId) {
                            content.requestId = `history-${uuidv4().slice(0, 8)}`;
                            console.log("[ChatProvider] Generated requestId for assistant message:", content.requestId);
                        }

                        processedMessages.push({ type: 'assistant', content, threadId: threadIdToLoad });
                        
                        // Extract artifacts from phases
                        if (content.phases) {
                            content.phases.forEach((phase: any) => {
                                if (phase.fields && Array.isArray(phase.fields)) {
                                    const artifactField = phase.fields.find(
                                        (field: any) => field.name === "artifact_name"
                                    );
                                    
                                    if (artifactField) {
                                        const contentField = phase.fields.find((field: any) => field.name === "content");
                                        const contentTypeField = phase.fields.find((field: any) => field.name === "content_type");
                                        
                                        if (contentField) {
                                            extractedArtifacts.push({
                                                name: artifactField.value,
                                                content: contentField.value,
                                                contentType: contentTypeField?.value || "text/plain",
                                                phase: phase.name
                                            });
                                        }
                                    }
                                }
                            });
                        }
                    }
                });

                console.log("[ChatProvider] Processed messages from history:", processedMessages);
                console.log("[ChatProvider] Extracted artifacts from history:", extractedArtifacts);
                
                setMessages(processedMessages);
                if (extractedArtifacts.length > 0) {
                    setArtifacts(extractedArtifacts);
                }
            }
        } catch (error) {
            console.error("[ChatProvider] Error loading chat history:", error);
        } finally {
            console.log("[ChatProvider] Chat history loading complete");
            setIsLoadingHistory(false);
        }
    }, []);

    useEffect(() => {
        console.log("[ChatProvider] MOUNT EFFECT: Initial threadId:", threadId);
        if (threadId) {
            console.log("[ChatProvider] Loading initial chat history");
            loadChatHistory(threadId);
        }
    }, [threadId, loadChatHistory]);

    return (
        <ChatContext.Provider value={{
            messages,
            threadId,
            isStreaming,
            currentWidget,
            config,
            artifacts,
            sendMessage,
            loadChatHistory,
            isLoadingHistory,
            updateConfig,
            setMessages,
            setCurrentWidget,
            setIsStreaming,
            setArtifacts
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
};