#!/usr/bin/env bash
# Convertit les documents RES-0xx en Word avec la charte RESOUT.
# Usage : tools/md2docx.sh [fichiers.md...]   (par défaut : tous les RES-0*.md sauf l'inventaire)
set -euo pipefail
cd "$(dirname "$0")/.."
REF=tools/reference.docx
OUT=word
mkdir -p "$OUT"
files=("$@")
if [ ${#files[@]} -eq 0 ]; then
  mapfile -t files < <(ls RES-0*.md | grep -v RES-000-inventaire)
fi
for f in "${files[@]}"; do
  base=$(basename "$f" .md)
  pandoc "$f" -f markdown+pipe_tables+yaml_metadata_block -t docx \
    --reference-doc="$REF" --toc --toc-depth=2 -M toc-title="Sommaire" \
    -o "$OUT/$base.docx"
  echo "ok $OUT/$base.docx"
done
