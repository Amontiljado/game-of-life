
#!/usr/bin/env bash

set -euo pipefail

INPUT_DIR="${1:-.}"
OUTPUT_FILE="${2:-presets.json}"
MAX_WIDTH="${3:-}"
MAX_HEIGHT="${4:-}"

if ! command -v jq &>/dev/null; then
    echo "Error: jq is not installed" >&2
    exit 1
fi

if [[ -n "$MAX_WIDTH" && ! "$MAX_WIDTH" =~ ^[0-9]+$ ]]; then
    echo "Error: WIDTH must be a positive integer" >&2
    exit 1
fi

if [[ -n "$MAX_HEIGHT" && ! "$MAX_HEIGHT" =~ ^[0-9]+$ ]]; then
    echo "Error: HEIGHT must be a positive integer" >&2
    exit 1
fi

if [[ -n "$MAX_WIDTH" && -z "$MAX_HEIGHT" ]] ||
   [[ -z "$MAX_WIDTH" && -n "$MAX_HEIGHT" ]]; then
    echo "Error: WIDTH and HEIGHT must be specified together" >&2
    exit 1
fi

TMP_FILE=$(mktemp)
SKIPPED_FILE=$(mktemp)

trap 'rm -f "$TMP_FILE" "$SKIPPED_FILE" "${TMP_FILE}.item"' EXIT

echo '[' > "$TMP_FILE"

FIRST=true

shopt -s nullglob

for FILE in "$INPUT_DIR"/*.rle; do
    echo "Processing: $FILE" >&2

    jq -n \
        --rawfile content "$FILE" '
        ($content | gsub("\r"; "")) as $content |
        ($content | split("\n")) as $lines |

        {
            name: (
                [$lines[] | select(startswith("#N")) |
                    ltrimstr("#N") | sub("^\\s+"; "")][0] // null
            ),

            description: (
                [$lines[] | select(startswith("#C") ) |
                    ltrimstr("#C") | sub("^\\s+"; "")]
            ),

            header: (
                [$lines[] | select(test("^x\\s*="))][0] // ""
            ),

            pattern: (
                [$lines[] | select(
                    length > 0 and
                    (startswith("#") | not) and
                    (test("^x\\s*=") | not)
                )] | join("")
            )
        }

        | . + (
            .header |
            capture(
                "x\\s*=\\s*(?<width>[0-9]+)\\s*,\\s*y\\s*=\\s*(?<height>[0-9]+)(\\s*,\\s*rule\\s*=\\s*(?<rule>[^,\\s]+))?"
            ) // error("Invalid RLE header")
        )

        | {
            name,
            description: (if (.description | length) > 0
                          then .description else null end),
            width: (.width | tonumber),
            height: (.height | tonumber),
            rule: (.rule // null),
            pattern
        }

        | with_entries(select(.value != null))
        ' > "${TMP_FILE}.item"

    # Проверяем размеры, если ограничения заданы
    if [[ -n "$MAX_WIDTH" ]]; then
        WIDTH=$(jq -r '.width' "${TMP_FILE}.item")
        HEIGHT=$(jq -r '.height' "${TMP_FILE}.item")
        # NAME=$(jq -r '.name' "${TMP_FILE}.item")
        NAME=$(jq -r '.name // empty' "${TMP_FILE}.item")

        if [[ -z "$NAME" ]]; then
            NAME=$(basename "$FILE" .rle)
            echo "Warning: #N not found in '$FILE'. Using filename: $NAME" >&2

            jq --arg name "$NAME" '.name = $name' \
                "${TMP_FILE}.item" > "${TMP_FILE}.updated"

            mv "${TMP_FILE}.updated" "${TMP_FILE}.item"
        fi

        if (( WIDTH > MAX_WIDTH || HEIGHT > MAX_HEIGHT )); then
            # echo "$NAME" >> "$SKIPPED_FILE"
            echo "$FILE" >> "$SKIPPED_FILE"
            continue
        fi
    fi

    if [ "$FIRST" = true ]; then
        FIRST=false
    else
        echo ',' >> "$TMP_FILE"
    fi

    cat "${TMP_FILE}.item" >> "$TMP_FILE"
done

echo ']' >> "$TMP_FILE"

mv "$TMP_FILE" "$OUTPUT_FILE"

echo "Done: $OUTPUT_FILE"

if [[ -s "$SKIPPED_FILE" ]]; then
    echo "" >&2
    echo "Skipped presets (field size exceeded):" >&2
    while IFS= read -r NAME; do
        echo "  - $NAME" >&2
    done < "$SKIPPED_FILE"
fi
