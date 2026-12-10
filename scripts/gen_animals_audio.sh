#!/usr/bin/env bash
# Usage: bash scripts/gen_animals_audio.sh MODEL_PATH [pt-PT|en]
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
model="${1:?Usage: bash scripts/gen_animals_audio.sh MODEL_PATH [pt-PT|en]}"
exec bash "$script_dir/gen_audio.sh" "$model" "${2:-pt-PT}" animals
