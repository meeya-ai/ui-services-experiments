/**
 * Client-side helper for direct LangGraph API interactions
 */

import { v4 as uuidv4 } from 'uuid';

// Environment variables (from .env.local)
const LANGGRAPH_API_URL = process.env.NEXT_PUBLIC_LANGGRAPH_API_URL || "http://localhost:8784";
const LANGGRAPH_API_KEY = process.env.NEXT_PUBLIC_LANGGRAPH_API_KEY || "";
const LANGGRAPH_ASSISTANT_ID = process.env.NEXT_PUBLIC_LANGGRAPH_ASSISTANT_ID || "storyboard_designer";

// --- Type definitions ---
export type GameStyle = "fantasy" | "sci_fi" | "modern" | "horror" | "mystery" | "comedy" | "adventure" | "hidden_objects" | "narrative_choices" | "dress_up_select" | string;

export interface Field {
    name: string;
    value: string;
}

export interface Phase {
    name: string;
    status: "complete" | "in_progress" | "pending" | "failed";
    fields: Field[];
    timestamp: string;
    reasoning?: string;
    error_message?: string;
}

export interface WidgetContent {
    title: string;
    phases: Phase[];
    requestId?: string;
}

export interface Artifact {
    name: string;
    content: string;
    contentType: string;
    phase: string;
}

export interface Message {
    type: "user" | "assistant";
    content: any;
    threadId?: string;
}

export interface StreamConfig {
    decisionModel?: string;
    maxAssetGroupsReturned?: number;
    maxTagsKeptPerAsset?: number;
    pitchVariations?: number;
    planningModel?: string;
    s3StoryboardBucket?: string;
    writingModel?: string;
    temperature?: number;
    [key: string]: any;
}

export interface StreamEvent {
    type: string;
    id?: string;
    content?: string;
    reasoning?: string;
    new_phase?: string;
    update_phase?: string;
    update_type?: "reasoning" | "field" | "artifact";
    field_name?: string;
    field_value?: string;
    error_message?: string;
    title?: string;
    thread_id?: string;
    stream_mode?: string;
    data?: any;
    artifact_name?: string;
    artifact_content?: string;
    artifact_type?: string;
    [key: string]: any;
}

export interface StreamOptions {
    prompt: string;
    gameStyle: GameStyle;
    threadId: string | null;
    requestId?: string; // Optional custom request ID
    config?: StreamConfig;
    onEvent: (event: StreamEvent) => void;
    onWidgetUpdate?: (widget: WidgetContent) => void;
    onArtifactUpdate?: (artifacts: Artifact[]) => void;
    onError?: (error: Error) => void;
    onComplete?: () => void;
    debug?: boolean;
}

export interface ThreadResponse {
    success: boolean;
    thread_id?: string;
    error?: string;
    data?: any;
}

/**
 * Stream a chat conversation directly from LangGraph API.
 * Extensive debugging is added for detailed tracing.
 */
export async function streamChat(options: StreamOptions): Promise<boolean> {
    console.log("[streamChat] Entering function with options:", options)
    const {
        prompt,
        gameStyle,
        threadId,
        requestId = uuidv4(),
        config,
        onEvent,
        onWidgetUpdate,
        onArtifactUpdate,
        onError,
        onComplete,
        debug = false
    } = options;

    // Initialize widget with a clean state
    const widgetRef = {
        current: {
            title: "Response",
            phases: [] as Phase[],
            requestId
        }
    };
    
    // Initialize artifacts array
    const artifactsRef = {
        current: [] as Artifact[]
    };
    
    console.log("[streamChat] Initialized widgetRef:", widgetRef.current);

    // Ensure callback is called with a deep clone to prevent mutability issues
    const updateWidget = (updatedWidget: WidgetContent) => {
        console.log("[streamChat] updateWidget called with:", updatedWidget);
        // Create a deep clone to avoid mutation issues
        const clonedWidget = JSON.parse(JSON.stringify(updatedWidget));
        widgetRef.current = { ...clonedWidget, requestId };

        if (onWidgetUpdate) {
            console.log("[streamChat] Calling onWidgetUpdate callback with cloned widget");
            onWidgetUpdate(widgetRef.current);
        }
        if (debug) {
            console.log('[STREAM] Widget updated:', JSON.stringify(widgetRef.current, null, 2));
        }
    };
    
    // Update artifacts and call the artifact update handler
    const updateArtifacts = (artifacts: Artifact[]) => {
        console.log("[streamChat] updateArtifacts called with:", artifacts);
        // Create a deep clone to avoid mutation issues
        artifactsRef.current = JSON.parse(JSON.stringify(artifacts));
        
        if (onArtifactUpdate) {
            console.log("[streamChat] Calling onArtifactUpdate callback with cloned artifacts");
            onArtifactUpdate(artifactsRef.current);
        }
        if (debug) {
            console.log('[STREAM] Artifacts updated:', JSON.stringify(artifactsRef.current, null, 2));
        }
    };

    try {
        console.log("[streamChat] Building payload");
        const payload = {
            "assistant_id": LANGGRAPH_ASSISTANT_ID,
            "input": {
                "user_prompt": prompt,
                "game_style": gameStyle,
                "request_id": requestId
            },
            ...(threadId && { "thread_id": threadId }),
            "stream_mode": "custom",
            ...(config && {
                "config": {
                    "configurable": {
                        ...config,
                        "request_id": requestId,
                        "timestamp": new Date().toISOString()
                    }
                }
            })
        };
        console.log("[streamChat] Payload built:", payload);

        if (debug) {
            console.log('[STREAM] Sending payload to LangGraph:', payload);
            console.log(`[STREAM] Request ID: ${requestId}`);
        }

        console.log("[streamChat] Making fetch call to", `${LANGGRAPH_API_URL}/runs/stream`);
        const response = await fetch(`${LANGGRAPH_API_URL}/runs/stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(LANGGRAPH_API_KEY && { 'x-api-key': LANGGRAPH_API_KEY }),
            },
            body: JSON.stringify(payload),
        });

        console.log("[streamChat] Fetch response received");
        console.log('[STREAM] Response status:', response.status, response.statusText);
        if (debug) {
            console.log('[STREAM] Response headers:', Object.fromEntries([...response.headers.entries()]));
        }

        if (!response.ok) {
            const errorText = await response.text().catch(() => 'Failed to get error details');
            console.error('[streamChat] Response error:', errorText);
            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                errorData = { error: errorText };
            }
            throw new Error(errorData?.error || `HTTP error! status: ${response.status}`);
        }

        if (!response.body) {
            console.error('[streamChat] Response body is null');
            throw new Error('Response body is null');
        }

        console.log("[streamChat] Starting to read stream");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let chunkCount = 0;

        // Pass a getter function to always retrieve the latest widgetRef.current
        const getWidget = () => widgetRef.current;
        const getArtifacts = () => artifactsRef.current;

        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                console.log(`[STREAM] Stream complete after ${chunkCount} chunks`);
                if (buffer.trim()) {
                    console.log('[STREAM] Processing final buffer:', buffer);

                    // Check if remaining buffer contains a valid SSE message
                    if (buffer.includes('event:') && buffer.includes('data:')) {
                        console.log('[STREAM] Found valid SSE message in final buffer');
                        processSSEChunk(buffer, onEvent, updateWidget, getWidget, updateArtifacts, getArtifacts, debug);
                    } else {
                        console.log('[STREAM] No valid SSE message in final buffer, skipping');
                    }
                }

                // Ensure all in-progress phases are marked as complete
                const finalPhases = widgetRef.current.phases.map(phase => ({
                    ...phase,
                    status: phase.status === "in_progress" ? "complete" : phase.status
                }));

                const finalWidget = { ...widgetRef.current, phases: finalPhases };
                console.log("[streamChat] Final widget before onComplete:", finalWidget);
                updateWidget(finalWidget);

                if (onComplete) {
                    console.log("[streamChat] Calling onComplete callback");
                    onComplete();
                }
                break;
            }

            chunkCount++;
            const text = decoder.decode(value, { stream: true });
            buffer += text;

            if (debug) {
                console.log(`[STREAM] Chunk ${chunkCount} decoded:`, text);
                console.log(`[STREAM] Buffer now (${buffer.length} chars):`, buffer);
            }

            // Parse SSE messages properly
            // SSE messages are separated by double newlines
            // Remove any \r characters from the buffer
            buffer = buffer.replace(/\r/g, '');
            const parts = buffer.split('\n\n');

            // The last part might be incomplete, so keep it in the buffer
            buffer = parts.pop() || '';

            const completeMessages = [];

            // Process each complete message part (those ending with double newlines)
            for (const part of parts) {
                if (part.trim()) {
                    // Check if this is a valid SSE message (contains both event and data)
                    if (part.includes('event:') && part.includes('data:')) {
                        console.log("Added message");
                        completeMessages.push(part);
                    } else if (debug) {
                        console.log(`[STREAM] Skipping invalid SSE message: ${part}`);
                    }
                }
            }

            if (debug && completeMessages.length > 0) {
                console.log(`[STREAM] Found ${completeMessages.length} complete messages to process`);
                console.log(`[STREAM] Remaining buffer (${buffer.length} chars):`, buffer);
            }

            // Process each complete message
            for (const message of completeMessages) {
                if (debug) {
                    console.log('[STREAM] Processing message:', message);
                }
                processSSEChunk(
                    message, 
                    onEvent, 
                    updateWidget, 
                    getWidget, 
                    updateArtifacts,
                    getArtifacts,
                    debug
                );
            }
        }

        console.log("[streamChat] Exiting successfully");
        return true;
    } catch (error) {
        console.error("[streamChat] Error occurred:", error);

        // If there are phases, mark the last one as failed
        if (widgetRef.current.phases.length > 0) {
            const phases = [...widgetRef.current.phases];
            const lastPhaseIndex = phases.length - 1;
            phases[lastPhaseIndex] = {
                ...phases[lastPhaseIndex],
                status: "failed",
                error_message: error instanceof Error ? error.message : String(error)
            };
            updateWidget({ ...widgetRef.current, phases });
        } else {
            // If no phases exist, create an error phase
            updateWidget({
                ...widgetRef.current,
                phases: [{
                    name: "Error",
                    status: "failed",
                    fields: [],
                    timestamp: new Date().toISOString(),
                    error_message: error instanceof Error ? error.message : String(error)
                }]
            });
        }

        if (onError) {
            onError(error instanceof Error ? error : new Error(String(error)));
        }
        return false;
    }
}

// Add this variable to track the last artifact event globally
let lastArtifactEvent: StreamEvent | null = null;

/**
 * Enhanced function to process SSE chunks and update widget state.
 * Now also handles artifact updates with a specific handler.
 */
function processSSEChunk(
    chunk: string,
    onEvent: (event: StreamEvent) => void,
    updateWidget: (widget: WidgetContent) => void,
    getWidget: () => WidgetContent,
    updateArtifacts: (artifacts: Artifact[]) => void,
    getArtifacts: () => Artifact[],
    debug = false
) {
    // Skip empty chunks and heartbeats
    if (!chunk.trim() || chunk.trim() === ": heartbeat") {
        console.log("[processSSEChunk] Skipping empty chunk or heartbeat");
        return;
    }

    console.log("[processSSEChunk] Raw chunk received:", chunk);

    // Filter out comment lines and empty lines, but preserve structure
    const lines = chunk.split('\n');
    const meaningfulLines = lines.filter(line => {
        const trimmed = line.trim();
        return !(trimmed === '' || trimmed.startsWith(':')) || line.includes('event:') || line.includes('data:');
    });

    if (!meaningfulLines.length) {
        console.log("[processSSEChunk] No meaningful lines found; skipping chunk.");
        return;
    }

    const filteredChunk = meaningfulLines.join('\n');
    console.log("[processSSEChunk] Filtered chunk:", filteredChunk);

    try {
        // Extract event type and data - more robust for multi-line data
        const eventRegex = /^event:\s*(\w+)$/m;
        const dataRegex = /^data:\s*({.*})$/ms;

        const eventMatch = filteredChunk.match(eventRegex);
        const dataMatch = filteredChunk.match(dataRegex);

        if (!eventMatch || !dataMatch) {
            console.warn("[processSSEChunk] Invalid SSE format. Skipping chunk:", filteredChunk);
            return;
        }

        const eventType = eventMatch[1];
        let eventData: any;

        try {
            // Clean the data string before parsing
            const cleanJsonStr = dataMatch[1].trim();
            eventData = JSON.parse(cleanJsonStr);
            console.log("[processSSEChunk] Parsed event data:", eventData);
        } catch (e) {
            console.error("[processSSEChunk] JSON parse failed for data:", dataMatch[1], e);
            return;
        }

        // Call onEvent with the parsed event
        onEvent({ type: eventType, ...eventData });
        console.log("[processSSEChunk] Handling event type:", eventType);

        // Get the latest widget state
        const currentWidget = getWidget();
        const currentArtifacts = getArtifacts();

        // Process custom events
        if (eventType === 'custom') {
            console.log("[processSSEChunk] Custom event detected");

            // Handle new phase creation
            if (eventData.new_phase) {
                console.log("[processSSEChunk] Handling new_phase:", eventData.new_phase);

                // Mark all in-progress phases as complete
                const updatedPhases = currentWidget.phases.map(phase => ({
                    ...phase,
                    status: phase.status === 'in_progress' ? 'complete' : phase.status
                }));

                // Add the new phase
                updatedPhases.push({
                    name: eventData.new_phase,
                    status: 'in_progress',
                    fields: [],
                    timestamp: new Date().toISOString()
                });

                const updatedWidget: WidgetContent = {
                    ...currentWidget,
                    phases: updatedPhases
                };

                console.log("[processSSEChunk] New phase added. Updated widget:", updatedWidget);
                updateWidget(updatedWidget);
            }
            // Handle phase updates
            else if (eventData.update_phase) {
                console.log("[processSSEChunk] Handling update_phase:", eventData.update_phase);
                
                // Check update type
                const updateType = eventData.update_type || "field";
                console.log("[processSSEChunk] Update type:", updateType);

                // Handle artifact updates
                if (updateType === "artifact") {
                    console.log("[processSSEChunk] Detected artifact update");
                    // Check for both naming conventions (artifact_content or content)
                    const artifactContent = eventData.artifact_content || eventData.content;
                    const artifactType = eventData.artifact_type || eventData.content_type || "text/plain";
                    
                    // Save last artifact event for debugging
                    lastArtifactEvent = {...eventData};
                    console.log("[processSSEChunk] Full artifact data:", JSON.stringify({
                        artifact_name: eventData.artifact_name,
                        content: artifactContent ? artifactContent.substring(0, 100) + "..." : null,
                        content_type: artifactType,
                        phase: eventData.update_phase
                    }));
                    
                    if (eventData.artifact_name && artifactContent) {
                        const newArtifact: Artifact = {
                            name: eventData.artifact_name,
                            content: artifactContent,
                            contentType: artifactType,
                            phase: eventData.update_phase
                        };
                        
                        console.log("[processSSEChunk] Processing new artifact:", newArtifact);
                        
                        // Check if the artifact already exists
                        const existingIndex = currentArtifacts.findIndex(a => a.name === newArtifact.name);
                        let updatedArtifacts;
                        
                        if (existingIndex >= 0) {
                            console.log("[processSSEChunk] Updating existing artifact");
                            updatedArtifacts = [...currentArtifacts];
                            updatedArtifacts[existingIndex] = newArtifact;
                        } else {
                            console.log("[processSSEChunk] Adding new artifact");
                            updatedArtifacts = [...currentArtifacts, newArtifact];
                        }
                        
                        // Update artifacts and call handler
                        updateArtifacts(updatedArtifacts);
                        
                        // Also add to phase fields for backward compatibility
                        const phaseIndex = currentWidget.phases.findIndex(phase => phase.name === eventData.update_phase);
                        if (phaseIndex >= 0) {
                            const updatedPhases = [...currentWidget.phases];
                            let updatedPhase = { ...updatedPhases[phaseIndex] };
                            
                            // Add fields for artifact
                            if (!updatedPhase.fields) {
                                updatedPhase.fields = [];
                            }
                            
                            // Add/update artifact_name field
                            const nameIndex = updatedPhase.fields.findIndex(f => f.name === "artifact_name");
                            if (nameIndex >= 0) {
                                updatedPhase.fields[nameIndex].value = eventData.artifact_name;
                            } else {
                                updatedPhase.fields.push({
                                    name: "artifact_name",
                                    value: eventData.artifact_name
                                });
                            }
                            
                            // Add/update content field
                            const contentIndex = updatedPhase.fields.findIndex(f => f.name === "content");
                            if (contentIndex >= 0) {
                                updatedPhase.fields[contentIndex].value = eventData.artifact_content;
                            } else {
                                updatedPhase.fields.push({
                                    name: "content",
                                    value: eventData.artifact_content
                                });
                            }
                            
                            // Add/update content_type field
                            const typeIndex = updatedPhase.fields.findIndex(f => f.name === "content_type");
                            if (typeIndex >= 0) {
                                updatedPhase.fields[typeIndex].value = eventData.artifact_type || "text/plain";
                            } else {
                                updatedPhase.fields.push({
                                    name: "content_type",
                                    value: eventData.artifact_type || "text/plain"
                                });
                            }
                            
                            updatedPhases[phaseIndex] = updatedPhase;
                            updateWidget({
                                ...currentWidget,
                                phases: updatedPhases
                            });
                        }
                        
                        return;
                    } else {
                        console.error("[processSSEChunk] Invalid artifact data:", eventData);
                    }
                }
                // Handle reasoning updates
                else if (updateType === "reasoning") {
                    console.log("[processSSEChunk] Reasoning update:", eventData.reasoning);
                    
                    const phaseIndex = currentWidget.phases.findIndex(phase => phase.name === eventData.update_phase);
                    if (phaseIndex >= 0) {
                        const updatedPhases = [...currentWidget.phases];
                        updatedPhases[phaseIndex] = {
                            ...updatedPhases[phaseIndex],
                            reasoning: eventData.reasoning
                        };
                        
                        updateWidget({
                            ...currentWidget,
                            phases: updatedPhases
                        });
                    }
                    return;
                }
                
                // Default field update handling
                const phaseIndex = currentWidget.phases.findIndex(phase => phase.name === eventData.update_phase);

                if (phaseIndex === -1) {
                    console.warn(`[processSSEChunk] Phase not found: ${eventData.update_phase}`);
                    // If the phase doesn't exist, create it
                    if (eventData.field_name) {
                        const newPhase: Phase = {
                            name: eventData.update_phase,
                            status: 'in_progress',
                            fields: [],
                            timestamp: new Date().toISOString()
                        };

                        if (eventData.field_name === 'status') {
                            newPhase.status = eventData.field_value;
                        } else {
                            newPhase.fields.push({
                                name: eventData.field_name,
                                value: eventData.field_value === null ? '' : String(eventData.field_value)
                            });
                        }

                        updateWidget({
                            ...currentWidget,
                            phases: [...currentWidget.phases, newPhase]
                        });
                    }
                    return;
                }

                // Update the existing phase
                const updatedPhases = [...currentWidget.phases];
                let updatedPhase = { ...updatedPhases[phaseIndex] };

                // Update field
                if (eventData.field_name) {
                    console.log("[processSSEChunk] Updating field:", eventData.field_name, "with value:", eventData.field_value);

                    if (eventData.field_name === 'status') {
                        updatedPhase.status = eventData.field_value;
                    } else {
                        // Ensure fields array exists
                        if (!updatedPhase.fields) {
                            updatedPhase.fields = [];
                        }

                        // Format the value
                        const fieldValue = eventData.field_value === null ? '' : String(eventData.field_value);

                        // Find or add the field
                        const fieldIndex = updatedPhase.fields.findIndex(f => f.name === eventData.field_name);
                        if (fieldIndex >= 0) {
                            updatedPhase.fields[fieldIndex] = {
                                ...updatedPhase.fields[fieldIndex],
                                value: fieldValue
                            };
                        } else {
                            updatedPhase.fields.push({
                                name: eventData.field_name,
                                value: fieldValue
                            });
                        }
                    }
                }

                // Update reasoning if provided
                if (eventData.reasoning) {
                    updatedPhase.reasoning = eventData.reasoning;
                }

                // Update error message if provided
                if (eventData.error_message) {
                    updatedPhase.error_message = eventData.error_message;
                    if (eventData.field_name !== 'status') {
                        updatedPhase.status = 'failed';
                    }
                }

                // Update the phase in the phases array
                updatedPhases[phaseIndex] = updatedPhase;

                // Update the widget
                const updatedWidget: WidgetContent = {
                    ...currentWidget,
                    phases: updatedPhases
                };

                console.log("[processSSEChunk] Phase updated. Updated widget:", updatedWidget);
                updateWidget(updatedWidget);
            }
            // Handle status updates
            else if (eventData.status) {
                console.log("[processSSEChunk] Handling direct status update:", eventData.status);

                // If status is a string that's not a valid status value, treat it as a new phase
                if (
                    typeof eventData.status === 'string' &&
                    !['complete', 'failed', 'in_progress', 'pending'].includes(eventData.status)
                ) {
                    // If there was a pending artifact event, process it now before creating a new phase
                    if (lastArtifactEvent && lastArtifactEvent.update_phase) {
                        console.log("[processSSEChunk] Processing pending artifact before phase change");
                        // Re-process the last artifact event
                        processSSEChunk(
                            JSON.stringify({
                                event: "custom",
                                data: JSON.stringify(lastArtifactEvent)
                            }),
                            onEvent,
                            updateWidget,
                            getWidget,
                            updateArtifacts,
                            getArtifacts,
                            debug
                        );
                        lastArtifactEvent = null;
                    }
                    
                    // Mark all in-progress phases as complete
                    const updatedPhases = currentWidget.phases.map(phase => ({
                        ...phase,
                        status: phase.status === 'in_progress' ? 'complete' : phase.status
                    }));

                    // Add the new phase
                    updatedPhases.push({
                        name: eventData.status,
                        status: 'in_progress',
                        fields: [],
                        timestamp: new Date().toISOString()
                    });

                    const updatedWidget: WidgetContent = {
                        ...currentWidget,
                        phases: updatedPhases
                    };

                    console.log("[processSSEChunk] Added new phase from status. Updated widget:", updatedWidget);
                    updateWidget(updatedWidget);
                }
                // If it's a valid status, update the last in-progress phase
                else {
                    // Check for pending artifact events before completing the phase
                    if (lastArtifactEvent && 
                        lastArtifactEvent.update_phase && 
                        eventData.status === 'complete' && 
                        eventData.field_name === 'status') {
                        console.log("[processSSEChunk] Processing pending artifact before phase completion");
                        
                        // Re-process the last artifact event
                        processSSEChunk(
                            JSON.stringify({
                                event: "custom",
                                data: JSON.stringify(lastArtifactEvent)
                            }),
                            onEvent,
                            updateWidget,
                            getWidget,
                            updateArtifacts,
                            getArtifacts,
                            debug
                        );
                        lastArtifactEvent = null;
                    }
                    
                    const updatedPhases = [...currentWidget.phases];
                    const lastInProgressIndex = updatedPhases.findIndex(p => p.status === 'in_progress');

                    if (lastInProgressIndex >= 0) {
                        updatedPhases[lastInProgressIndex] = {
                            ...updatedPhases[lastInProgressIndex],
                            status: 'complete'
                        };

                        console.log("[processSSEChunk] Marked in-progress phase as complete via status update.");
                        updateWidget({ ...currentWidget, phases: updatedPhases });
                    }
                }
            }

            // Update title if provided
            if (eventData.title) {
                console.log("[processSSEChunk] Updating title to:", eventData.title);
                updateWidget({ ...currentWidget, title: eventData.title });
            }
        }
    } catch (error) {
        console.error("[processSSEChunk] Error processing SSE chunk:", error, filteredChunk);
    }
}

/**
 * Create a new thread directly with LangGraph API.
 */
export async function createThread(): Promise<ThreadResponse> {
    console.log("[createThread] Entering function");
    try {
        const response = await fetch(`${LANGGRAPH_API_URL}/threads`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(LANGGRAPH_API_KEY && { "x-api-key": LANGGRAPH_API_KEY }),
            },
            body: JSON.stringify({}),
        });
        console.log("[createThread] Response status:", response.status);
        if (!response.ok) {
            const errorText = await response.text();
            console.error("[createThread] Error response:", errorText);
            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                errorData = { error: errorText };
            }
            return { success: false, error: errorData?.error || `Failed to create thread: ${response.statusText}` };
        }
        const data = await response.json();
        console.log("[createThread] Thread created successfully:", data);
        return { success: true, thread_id: data.thread_id };
    } catch (error) {
        console.error("[createThread] Exception occurred:", error);
        return { success: false, error: error instanceof Error ? error.message : String(error) };
    }
}

/**
 * Get thread history directly from LangGraph API.
 */
export async function getThreadHistory(threadId: string): Promise<ThreadResponse> {
    console.log(`[getThreadHistory] Fetching history for thread: ${threadId}`);
    try {
        const response = await fetch(`${LANGGRAPH_API_URL}/threads/${threadId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                ...(LANGGRAPH_API_KEY && { "x-api-key": LANGGRAPH_API_KEY }),
            },
        });
        console.log("[getThreadHistory] Response status:", response.status);
        if (!response.ok) {
            const errorText = await response.text();
            console.error("[getThreadHistory] Error response:", errorText);
            let errorData;
            try {
                errorData = JSON.parse(errorText);
            } catch (e) {
                errorData = { error: errorText };
            }
            return { success: false, error: errorData?.error || `Failed to get thread: ${response.statusText}` };
        }
        const data = await response.json();
        console.log("[getThreadHistory] History fetched. Data size:", data ? Object.keys(data).length : 0);
        return { success: true, data };
    } catch (error) {
        console.error("[getThreadHistory] Exception occurred:", error);
        return { success: false, error: error instanceof Error ? error.message : String(error) };
    }
}