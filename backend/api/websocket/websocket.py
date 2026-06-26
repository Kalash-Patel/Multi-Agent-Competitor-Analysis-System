# pyrefly: ignore [missing-import]
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
# pyrefly: ignore [missing-import]
from fastapi.encoders import jsonable_encoder
from graph.graph import compiled_graph
from state.agent_state import AgentState

websocket_router = APIRouter()

@websocket_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    # Step 1 — Accept WebSocket connection
    await websocket.accept()
    print("WebSocket client connected.")
    try:
        # Step 2 — Receive user query
        # Attempt to parse as JSON first, fallback to text
        try:
            data = await websocket.receive_json()
            query = data.get("query", "")
        except Exception:
            # Fallback to reading raw text
            query = await websocket.receive_text()
            
        if not query:
            await websocket.send_json({"event": "error", "message": "No query provided"})
            await websocket.close()
            return

        # Step 3 — Build initial State
        initial_state: AgentState = {
            "original_query": query,
            "messages": [],
            "tasklist": [],
            "current_task_index": 0,
            "replan_reason": "",
            "search_results": [],
            "search_status": "",
            "current_query": "",
            "unable_to_find": False,
            "code_written": "",
            "code_output": "",
            "code_error": "",
            "needs_search": False,
            "execution_retry": 0,
            "code_status": "",
            "verdict": "",
            "feedback": "",
            "goto": "",
            "retry_count": 0,
            "final_report": "",
            "clarification_question": ""
        }
        
        await websocket.send_json({
            "event": "session_start",
            "query": query
        })

        # Step 4 — Stream graph execution
        current_state = initial_state.copy()
        async for event in compiled_graph.astream(initial_state, stream_mode="updates"):
            for node, updates in event.items():
                # Accumulate the state changes to form the final state
                for key, val in updates.items():
                    if key in ["messages", "tasklist", "search_results"]:
                        if current_state.get(key) is None:
                            current_state[key] = []
                        current_state[key].extend(val)
                    else:
                        current_state[key] = val
                
                # Send the node update back to the client
                await websocket.send_json({
                    "event": "node_update",
                    "node": node,
                    "updates": jsonable_encoder(updates)
                })

        # Step 5 — Send final result
        await websocket.send_json({
            "event": "final_result",
            "state": jsonable_encoder(current_state)
        })

    except WebSocketDisconnect:
        # Step 6 — Handle disconnection
        print("WebSocket client disconnected.")
    except Exception as e:
        print(f"Error in WebSocket handler: {e}")
        try:
            await websocket.send_json({"event": "error", "message": str(e)})
        except Exception:
            pass
