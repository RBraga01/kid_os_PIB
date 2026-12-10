#!/usr/bin/env bash
# Generate the built-in kiosk clips using a local Piper model and FFmpeg.
# Usage: bash scripts/gen_audio.sh MODEL_PATH [pt-PT|en]
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
audio_dir="$script_dir/../frontend/public/generic-audio"
model="${1:?Usage: bash scripts/gen_audio.sh MODEL_PATH [pt-PT|en]}"
language="${2:-pt-PT}"
group="${3:-kiosk}"

case "$language" in
  pt-PT) ;;
  en) audio_dir="$audio_dir/en" ;;
  *) echo "Unsupported language: $language" >&2; exit 1 ;;
esac
[[ -f "$model" ]] || { echo "Piper model not found: $model" >&2; exit 1; }
command -v piper >/dev/null
command -v ffmpeg >/dev/null
mkdir -p "$audio_dir"

clips=$(node -e '
  const fs = require("node:fs");
  const [file, language, group] = process.argv.slice(1);
  const catalog = JSON.parse(fs.readFileSync(file, "utf8"))[language];
  for (const [name, text] of Object.entries(catalog)) {
    if (name.startsWith("animal_") === (group === "animals")) {
      console.log(name + "\t" + text);
    }
  }
' "$script_dir/../frontend/lib/voiceCatalog.json" "$language" "$group")

tmp=$(mktemp --suffix=.wav)
trap 'rm -f -- "$tmp"' EXIT
while IFS=$'\t' read -r name text; do
  printf '%s\n' "$text" | piper --model "$model" --length-scale 1.3 --output-file "$tmp"
  ffmpeg -nostdin -y -loglevel error -i "$tmp" -af "apad=pad_dur=0.2" "$audio_dir/$name.wav"
  printf '%s: %s\n' "$name" "$text"
done <<< "$clips"
