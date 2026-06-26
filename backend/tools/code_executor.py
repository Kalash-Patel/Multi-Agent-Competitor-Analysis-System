# Python REPL sandbox execution
import sys
import io
import traceback
import threading

def execute_with_timeout(code: str, timeout: int = 30) -> dict:
    result = {"output": "", "error": f"Timed out after {timeout}s", "success": False}
    
    def run():
        result.update(execute_code(code))
    
    thread = threading.Thread(target=run)
    thread.start()
    thread.join(timeout=timeout)
    return result
    
def execute_code(code: str) -> dict:
    """
    Executes a Python code string, captures its stdout and any exceptions.
    
    Args:
        code (str): The Python code string to execute.
        
    Returns:
        dict: A dictionary containing:
            - "output" (str): The captured stdout from print statements.
            - "error" (str): The exception traceback if an exception occurred, otherwise empty.
            - "success" (bool): True if execution succeeded without exception, False otherwise.
    """
    old_stdout = sys.stdout
    redirected_output = io.StringIO()
    sys.stdout = redirected_output
    
    error_msg = ""
    success = True
    
    try:
        # Using a unified globals/locals dictionary to avoid scoping issues inside exec
        exec_globals = {}
        exec(code, exec_globals)
    except BaseException as e:
        success = False
        error_msg = traceback.format_exc()
    finally:
        sys.stdout = old_stdout
        
    return {
        "output": redirected_output.getvalue(),
        "error": error_msg,
        "success": success
    }