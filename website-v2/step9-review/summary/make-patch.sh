#!/bin/sh
# Rebuilds nightly-summary.patch against the release as it would sit at the root of the repository after launch.
set -e
here=$(cd "$(dirname "$0")" && pwd); t=$(mktemp -d); mkdir -p "$t/a/methodology" "$t/b"
cp "$here/../../release/index.html" "$t/a/"; cp "$here/../../release/methodology/index.html" "$t/a/methodology/"
cp -r "$t/a/." "$t/b/"; mkdir -p "$t/b/scripts" "$t/b/.github/workflows"
cp "$here/scripts/summary.mjs" "$t/b/scripts/"; cp "$here/.github/workflows/summary.yml" "$t/b/.github/workflows/"
sed -i "s/for(const f of\['index','lifts'\])/for(const f of['index','lifts','summary'])/" "$t/b/index.html"
sed -i 's/for(const f of\["index","lifts"\])/for(const f of["index","lifts","summary"])/' "$t/b/methodology/index.html"
cd "$t"; git diff --no-index --no-prefix a b | sed -E 's#^(diff --git )a/(\S+) b/(\S+)#\1a/\2 b/\3#; s#^diff --git b/#diff --git a/#' > "$here/nightly-summary.patch" || true
rm -r "$t"; grep -c '^diff' "$here/nightly-summary.patch"
