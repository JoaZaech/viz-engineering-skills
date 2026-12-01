#!/usr/bin/env bash
# Copies this case's input from the shared example instead of keeping a copy here.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
ex="$here/../../../../examples/seattle-rides"
cp "$ex/data.csv" . && mkdir -p docs && cp "$ex"/docs/*.md docs/ && cp "$here/files/docs/task-abstraction.md" docs/  # the example has no task doc
