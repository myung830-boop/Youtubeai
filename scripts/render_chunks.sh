#!/usr/bin/env bash
# 긴 영상을 구간별로 나눠 렌더(렌더러 자원 누적 오류 방지) → 이어 붙이고 소리 합침.
# 사용: scripts/render_chunks.sh <CompositionId> <out.mp4> [scale] [chunkFrames]
set -e
ID=$1; OUT=$2; SCALE=${3:-1}; CH=${4:-2200}
cd "$(dirname "$0")/.."
BROWSER=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
TMP=$(mktemp -d out/chunks.XXXX)
TOTAL=$(npx remotion compositions --browser-executable="$BROWSER" 2>/dev/null | awk -v id="$ID" '$1==id{print $(NF-2)}')
echo "총 $TOTAL 프레임, 구간 $CH"
i=0; s=0
while [ $s -lt $TOTAL ]; do
  e=$((s+CH-1)); [ $e -ge $TOTAL ] && e=$((TOTAL-1))
  rm -rf /tmp/remotion-*
  npx remotion render "$ID" "$TMP/v$i.mp4" --frames=$s-$e --muted --scale=$SCALE --concurrency=3 --browser-executable="$BROWSER" --log=error 2>&1 | grep -v "^Rendered\|^Encoded" || true
  [ -s "$TMP/v$i.mp4" ] || { echo "구간 $i 실패"; exit 1; }
  echo "file '$(pwd)/$TMP/v$i.mp4'" >> "$TMP/list.txt"
  i=$((i+1)); s=$((e+1))
done
npx remotion render "$ID" "$TMP/audio.wav" --codec=wav --browser-executable="$BROWSER" --log=error 2>&1 | grep -v "^Rendered\|^Encoded" || true
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -i "$TMP/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
rm -rf "$TMP"
echo "완성: $OUT"
