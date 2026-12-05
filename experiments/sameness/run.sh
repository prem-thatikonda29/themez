#!/bin/bash
# Generates 10 briefs x 3 setups via `hermes`: plain, design-taste-frontend skill, and
# the skill plus an assigned hero layout (layouts.tsv).
# Skips pages that already exist. Override with MODEL= and PROVIDER=.
D="$(cd "$(dirname "$0")" && pwd)"
SKILL="$HOME/.claude/skills/design-taste-frontend/SKILL.md"
MODEL="${MODEL:-gpt-6.1-terra}"
PROVIDER="${PROVIDER:-openai-codex}"
[ -f "$SKILL" ] || { echo "Missing $SKILL"; exit 1; }
mkdir -p "$D/pages"
WORK="$(mktemp -d)"
cd "$WORK" || exit 1
BASE="You are a web designer. Reply with only one complete, self-contained HTML document (inline CSS; web fonts by link are allowed; no build step). Do not use any tools. No commentary and no code fences."
fail=0
while IFS=$'\t' read -r id brief; do
  for setup in plain skill layout; do
    out="$D/pages/$setup-$id.html"
    [ -s "$out" ] && continue
    {
      echo "$BASE"
      if [ $setup != plain ]; then printf '\nFollow this design skill:\n\n'; cat "$SKILL"; fi
      printf '\nTask: Design a landing page for %s. Invent any names and details you need.\n' "$brief"
      if [ $setup = layout ]; then
        printf '\nAssigned hero layout (this overrides any layout guidance above, and you must use it): %s\n' "$(awk -F'\t' -v i="$id" '$1==i{print $3}' "$D/layouts.tsv")"
      fi
    } > query.txt
    echo "generating $setup-$id"
    # --safe-mode drops user config, memory and MCP; `todo` is the one enabled toolset and cannot touch anything.
    hermes chat --query-file query.txt --format stream-json --safe-mode --provider "$PROVIDER" -m "$MODEL" \
      -t todo --max-turns 2 --source tool < /dev/null > out.jsonl 2> err.txt
    python3 -I -c 'import sys,re,json
ev=[json.loads(l) for l in open("out.jsonl") if l.startswith("{")]
res=next((e for e in ev if e.get("type")=="result"),{})
m=re.search(r"<!doctype html.*</html>",res.get("text",""),re.I|re.S)
if not m: sys.exit("no complete HTML: "+str(res.get("error") or res.get("exit_code")))
open(sys.argv[1],"w").write(m.group(0))
print("  tokens",res.get("tokens",{}).get("total"),"event types",sorted({e["type"] for e in ev}))' "$out" || { echo "FAILED $setup-$id"; fail=$((fail+1)); }
  done
done < "$D/briefs.tsv"
echo "done: $(ls "$D/pages" | wc -l | tr -d ' ') pages, $fail failures"
