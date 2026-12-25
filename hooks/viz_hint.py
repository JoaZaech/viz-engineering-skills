#!/usr/bin/env python3
"""Claude Code hook: tell the model to load the viz skill when the work is visual.

A skill description alone is often skipped, so this fires from the harness:
on a prompt that names a chart, and on the first read or edit of chart code.
"""
import json
import re
import sys
import tempfile
from pathlib import Path

PROMPT = re.compile(r"\b(charts?|plot(s|ted|ting)?|graphs?|dashboards?|visuali[sz]\w*|diagramm\w*|heat ?maps?|histograms?|scatter\w*)\b", re.I)
CODE = re.compile(r"\b(matplotlib|seaborn|plotly|altair|bokeh|ggplot2?|recharts|echarts|vega(-lite)?|chart\.js|d3)\b", re.I)
HINT = ("This work touches a visualization. Call the Skill tool with skill \"{}\" before "
        "writing, changing or advising on it, unless it is already loaded or the work is not visual after all.")


def hint(event: dict) -> bool:
    if event.get("hook_event_name") == "UserPromptSubmit":
        return bool(PROMPT.search(event.get("prompt", "")))
    path = Path(event.get("tool_input", {}).get("file_path", ""))
    try:
        if not CODE.search(path.read_text(errors="ignore")[:100_000]):
            return False
    except OSError:
        return False
    # once per session: a reminder on every read is noise
    marker = Path(tempfile.gettempdir()) / f"viz-hint-{re.sub(r'[^A-Za-z0-9-]', '', event.get('session_id', ''))}"
    if marker.exists():
        return False
    marker.touch()
    return True


if __name__ == "__main__":
    event = json.load(sys.stdin)
    if hint(event):
        name = sys.argv[1] if len(sys.argv) > 1 else "viz"
        print(json.dumps({"hookSpecificOutput": {"hookEventName": event["hook_event_name"],
                                                 "additionalContext": HINT.format(name)}}))
