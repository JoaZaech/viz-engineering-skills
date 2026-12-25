import json
import subprocess
import sys
import uuid
from pathlib import Path

HOOK = Path(__file__).with_name("viz_hint.py")


def run(event):
    return subprocess.run([sys.executable, str(HOOK)], input=json.dumps(event), capture_output=True, text=True, check=True).stdout


def test_prompt():
    ask = lambda p: run({"hook_event_name": "UserPromptSubmit", "prompt": p})
    assert "viz" in ask("make the colours of the graph nicer")
    assert "viz" in ask("I want a small dashboard")
    assert ask("rename the column region to area in sales.csv") == ""
    assert ask("figure out why the explorer crashes") == ""


def test_chart_code_once_per_session(tmp_path):
    code, plain = tmp_path / "plot.py", tmp_path / "other.py"
    code.write_text("import matplotlib.pyplot as plt\n")
    plain.write_text("print(1)\n")
    session = uuid.uuid4().hex
    read = lambda f: run({"hook_event_name": "PostToolUse", "session_id": session, "tool_input": {"file_path": str(f)}})
    assert read(plain) == ""
    assert "viz" in read(code)
    assert read(code) == ""
