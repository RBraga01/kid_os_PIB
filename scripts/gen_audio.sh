#!/usr/bin/env bash
# Generates generic kiosk voice clips using a local Piper model.
# Run on RPi5 where piper and ffmpeg are installed.
# Usage: bash scripts/gen_audio.sh MODEL_PATH
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AUDIO_DIR="$SCRIPT_DIR/../frontend/public/generic-audio"
MODEL="${1:?Usage: bash scripts/gen_audio.sh MODEL_PATH}"

if [[ ! -f "$MODEL" ]]; then
  echo "ERROR: piper model not found at $MODEL"
  exit 1
fi
command -v piper >/dev/null
command -v ffmpeg >/dev/null

mkdir -p "$AUDIO_DIR"

declare -A PHRASES=(
  ["boop_0"]="Ai!"
  ["boop_1"]="Para com isso!"
  ["boop_2"]="Fizeste-me rir!"
  ["eye_0"]="Estou a ver-te!"
  ["eye_1"]="Olá!"
  ["eye_2"]="Viste alguma coisa?"
  ["forehead_0"]="Estou a pensar..."
  ["forehead_1"]="Hmm..."
  ["forehead_2"]="Boa ideia!"
  ["mouth_0"]="Haha!"
  ["mouth_1"]="Isso é engraçado!"
  ["mouth_2"]="Estou a rir!"
  ["cheek_0"]="Estou com vergonha!"
  ["cheek_1"]="Uau..."
  ["cheek_2"]="Oh!"
  ["wake_0"]="Estou aqui!"
  ["wake_1"]="Olá de novo!"
  ["wake_2"]="Acordei!"
  ["idle_warn_0"]="Estou com sono..."
  ["idle_warn_1"]="Alguém aí?"
  ["idle_warn_2"]="Vou dormir..."
  ["ui_cores_pergunta"]="Que cor é esta?"
  ["ui_animais_pergunta"]="Que animal é este?"
  ["ui_memoria"]="Encontra os pares!"
  ["ui_correto"]="Muito bem!"
  ["ui_contar_1"]="Encontra o número um."
  ["ui_contar_2"]="Encontra o número dois."
  ["ui_contar_3"]="Encontra o número três."
  ["ui_contar_4"]="Encontra o número quatro."
  ["ui_contar_5"]="Encontra o número cinco."
  ["ui_testar_voz"]="Olá! Consegues ouvir-me?"
  ["ui_parabens"]="Conseguiste!"
  ["ui_picker_cores"]="Vamos brincar com as cores!"
  ["ui_picker_animais"]="Vamos ver os animais!"
  ["ui_picker_bolhas"]="Vamos rebentar bolhas!"
  ["ui_picker_memoria"]="Vamos encontrar pares!"
  ["ui_picker_contar"]="Vamos contar!"
  ["prompt_0"]="Vai buscar algo azul que encontres em casa!"
  ["prompt_1"]="Vamos desenhar juntos! Pega numa folha e num lápis!"
  ["prompt_2"]="Consegues encontrar algo redondo pela casa?"
  ["prompt_3"]="Vai ver o que está fora da janela!"
  ["prompt_4"]="Podes ir saltar cinco vezes?"
  ["prompt_5"]="Vai abraçar alguém da família!"
  ["prompt_6"]="Consegues encontrar um livro preferido?"
  ["prompt_7"]="Vamos construir algo com blocos ou caixas!"
)

TOTAL=${#PHRASES[@]}
COUNT=0

for name in "${!PHRASES[@]}"; do
  text="${PHRASES[$name]}"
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

echo ""
echo "Done — $COUNT files written to $AUDIO_DIR"
