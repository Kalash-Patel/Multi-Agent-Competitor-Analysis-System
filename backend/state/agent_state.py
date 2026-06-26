# AgentState Typeddict — all 20 fields

from typing import TypedDict, Annotated, List, Dict
import operator

class AgentState(TypedDict):

    # ── GLOBAL ──────────────────────────────────────────
    original_query: str                                    
    messages: Annotated[List[Dict], operator.add]          

    # ── PLANNER ─────────────────────────────────────────
    # tasklist items match the Planner output schema:
    # {
    #   "id": int,
    #   "description": str,
    #   "assigned_agent": "search" | "code_agent",
    #   "dependencies": List[int]
    # }
    tasklist: Annotated[List[Dict], operator.add]          
    current_task_index: int                                
    replan_reason: str                                     

    # ── SEARCH ──────────────────────────────────────────
    search_results: Annotated[List[Dict], operator.add]    
    search_status: str                                     
    current_query: str                                     
    unable_to_find: bool                                   

    # ── CODE AGENT ──────────────────────────────────────
    code_written: str                                      
    code_output: str                                       
    code_error: str                                        
    needs_search: bool                                     
    execution_retry: int                                   
    code_status: str                                  

    # ── CRITIC ──────────────────────────────────────────
    verdict: str                                           
    feedback: str                                          
    goto: str                                              
    retry_count: int                                       
    final_report: str                                      
    clarification_question: str 
    score: int
    checklist: List[Dict]

