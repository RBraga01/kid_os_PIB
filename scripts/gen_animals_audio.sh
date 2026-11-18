#!/usr/bin/env bash
# Generates 6 animal name .wav files for the Animals activity.
# Run on RPi5. Usage: bash scripts/gen_animals_audio.sh [MODEL_PATH]
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AUDIO_DIR="$SCRIPT_DIR/../frontend/public/generic-audio"
MODEL="${1:?Usage: bash scripts/gen_animals_audio.sh MODEL_PATH}"

if [[ ! -f "$MODEL" ]]; then
  echo "ERROR: piper model not found at $MODEL"
  exit 1
fi

command -v piper >/dev/null 2>&1 || { echo "ERROR: piper not found in PATH"; exit 1; }
command -v ffmpeg >/dev/null 2>&1 || { echo "ERROR: ffmpeg not found in PATH"; exit 1; }

mkdir -p "$AUDIO_DIR"

declare -A ANIMALS=(
  ["animal_cao"]="Cão"
  ["animal_gato"]="Gato"
  ["animal_pato"]="Pato"
  ["animal_vaca"]="Vaca"
  ["animal_porco"]="Porco"
  ["animal_peixe"]="Peixe"
)

TOTAL=${#ANIMALS[@]}
COUNT=0

for name in "${!ANIMALS[@]}"; do
  text="${ANIMALS[$name]}"
  out="$AUDIO_DIR/${name}.wav"
  tmp="$AUDIO_DIR/${name}_tmp.wav"

  echo "$text" | piper \
    --model "$MODEL" \
    --length-scale 1.3 \
    --output-file "$tmp"

  ffmpeg -y -loglevel quiet \
    -i "$tmp" \
    -af "apad=pad_dur=0.2" \
    "$out"

  rm "$tmp"
  COUNT=$((COUNT + 1))
  echo "[$COUNT/$TOTAL] $name: $text"
done

echo "Done — $COUNT animal audio files in $AUDIO_DIR"
