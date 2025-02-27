// hooks/useGraphStream.ts
import { useState, useEffect, useRef, useCallback } from "react";

type StreamMode = "values" | "messages" | "updates" | "events" | "debug" | "custom" | "messages-tuple";

interface StreamPart {
    event: string;
    data: any;
}

interface GraphStreamOptions {
    apiUrl: string;
    threadId?: string;
    onEvent?: (event: string, data: any) => void;
    onMetadata?: (data: any) => void;
    onValues?: (data: any) => void;
    onMessages?: (data: any) => void;
    onCustomEvent?: (data: any) => void;
    onDebug?: (data: any) => void;
    onError?: (error: any) => void;
    onFinish?: () => void;
    streamMode?: StreamMode | StreamMode[];
    streamSubgraphs?: boolean;
}

export function useGraphStream({
    apiUrl,
    threadId,
    onEvent,
    onMetadata,
    onValues,
    onMessages,
    onCustomEvent,
    onDebug,
    onError,
    onFinish,
    streamMode = ["values", "custom"],
    streamSubgraphs = false,
}: GraphStreamOptions) {
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    const stopStream = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setIsStreaming(false);
    }, []);

    const streamRun = useCallback(
        async (input: any, options: any = {}) => {
            try {
                setError(null);
                setIsStreaming(true);

                abortControllerRef.current = new AbortController();
                const signal = abortControllerRef.current.signal;

                // Prepare the request payload
                const payload = {
                    input,
                    stream_mode: streamMode,
                    stream_subgraphs: streamSubgraphs,
                    ...options,
                };

                // Determine the endpoint based on whether threadId is provided
                let endpoint;

                if (threadId) {
                    // If threadId is provided, use the threads API
                    endpoint = `${apiUrl}/threads/${threadId}/runs/stream`;
                } else {
                    // If no threadId, use the stateless run endpoint
                    endpoint = `${apiUrl}/runs/stream`;
                }

                // Make the streaming request
                const response = await fetch(endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                    signal,
                });

                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`HTTP error ${response.status}: ${errText}`);
                }

                if (!response.body) {
                    throw new Error("Response body is null");
                }

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = "";

                // Process the stream
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    // Process any complete events in the buffer
                    const lines = buffer.split("\n\n");
                    buffer = lines.pop() || "";

                    for (const line of lines) {
                        if (line.trim() === "") continue;

                        try {
                            // Extract event type and data from the SSE format
                            const eventMatch = line.match(/^event: (.+)$/m);
                            const dataMatch = line.match(/^data: (.+)$/m);

                            if (eventMatch && dataMatch) {
                                const event = eventMatch[1];
                                const data = JSON.parse(dataMatch[1]);

                                // Call the appropriate handler based on the event type
                                onEvent?.(event, data);

                                switch (event) {
                                    case "metadata":
                                        onMetadata?.(data);
                                        break;
                                    case "values":
                                        onValues?.(data);
                                        break;
                                    case "messages":
                                        onMessages?.(data);
                                        break;
                                    case "custom":
                                        onCustomEvent?.(data);
                                        break;
                                    case "debug":
                                        onDebug?.(data);
                                        break;
                                    case "end":
                                        onFinish?.();
                                        setIsStreaming(false);
                                        break;
                                }
                            }
                        } catch (e) {
                            console.error("Error parsing event:", e);
                        }
                    }
                }

                onFinish?.();
                setIsStreaming(false);
            } catch (err) {
                if (err.name !== "AbortError") {
                    const error = err instanceof Error ? err : new Error(String(err));
                    setError(error);
                    onError?.(error);
                }
                setIsStreaming(false);
            }
        },
        [apiUrl, threadId, streamMode, streamSubgraphs, onEvent, onMetadata, onValues, onMessages, onCustomEvent, onDebug, onError, onFinish]
    );

    // Clean up on unmount
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, []);

    return {
        streamRun,
        stopStream,
        isStreaming,
        error,
    };
}