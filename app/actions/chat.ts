"use server";

import { revalidatePath } from "next/cache";

export async function sendChatMessage({
    prompt,
    gameStyle,
    threadId,
    config
}: {
    prompt: string;
    gameStyle: string;
    threadId: string | null;
    config?: any;
}) {
    // Build the payload expected by your LangGraph graph
    const payload = {
        "assistant_id": process.env.LANGGRAPH_ASSISTANT_ID || "storyboard_designer",
        input: {user_prompt: prompt, game_style: gameStyle},
        ...(threadId && { thread_id: threadId }), // Note: LangGraph typically uses snake_case
        ...(config && {
            stream_mode: "events",
            config: {
                configurable: {
                    ...config,
                    // Add any other necessary metadata
                    user_id: process.env.USER_ID || "anonymous",
                    timestamp: new Date().toISOString()
                }
            }
        })
    };

    const apiUrl = process.env.LANGGRAPH_API_URL || "http://localhost:8784";
    const apiKey = process.env.LANGGRAPH_API_KEY || "";

    try {
        const res = await fetch(`${apiUrl}/runs/stream`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(apiKey && { "x-api-key": apiKey }),
            },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            console.error("LangGraph API error", res.status);
            return { 
                success: false, 
                error: `Failed to submit request to LangGraph: ${res.statusText}` 
            };
        }

        // Convert the stream to an ArrayBuffer to safely pass to the client
        const arrayBuffer = await res.arrayBuffer();
        
        // Return a plain object with the data
        return { 
            success: true, 
            data: arrayBuffer
        };
    } catch (error) {
        console.error("Error in sendChatMessage:", error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : String(error)
        };
    }
}

export async function getThread(threadId: string) {
    const apiUrl = process.env.LANGGRAPH_API_URL || "http://localhost:8784";
    const apiKey = process.env.LANGGRAPH_API_KEY || "";

    try {
        const res = await fetch(`${apiUrl}/threads/${threadId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                ...(apiKey && { "x-api-key": apiKey }),
            },
        });

        if (!res.ok) {
            console.error("LangGraph API error", res.status);
            return { success: false, error: `Failed to get thread: ${res.statusText}` };
        }

        const data = await res.json();
        return { success: true, data };
    } catch (error) {
        console.error("Error in getThread:", error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : String(error)
        };
    }
}

export async function createThread() {
    const apiUrl = process.env.LANGGRAPH_API_URL || "http://localhost:8784";
    const apiKey = process.env.LANGGRAPH_API_KEY || "";

    try {
        const res = await fetch(`${apiUrl}/threads`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(apiKey && { "x-api-key": apiKey }),
            },
            body: JSON.stringify({}),
        });

        if (!res.ok) {
            console.error("LangGraph API error", res.status);
            return { success: false, error: `Failed to create thread: ${res.statusText}` };
        }

        const data = await res.json();
        return { success: true, thread_id: data.thread_id };
    } catch (error) {
        console.error("Error in createThread:", error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : String(error)
        };
    }
}