#!/usr/bin/env bash
# Check a finished reel, or study any video you have the right to analyse.
# Usage: check_reel.sh video.mp4 [output-folder] [loop-start-seconds; use 0.2 if a cover frame opens the video]
# Needs ffmpeg and ffprobe. Makes sheet.jpg (2 frames a second) and first_last.jpg.
set -euo pipefail
if [ $# -lt 1 ] || [ "$1" = "--help" ]; then sed -n '2,4p' "$0"; exit 0; fi
V="$1"; O="${2:-$(dirname "$V")/check}"; START="${3:-0}"; mkdir -p "$O"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
IFS=, read -r W H R < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$V")
echo "Size: ${W}x${H}   Frame rate: $R   Length: ${D}s"
[ "$W" = 1080 ] && [ "$H" = 1920 ] || echo "WARN: expected 1080x1920"

ROWS=$(awk -v d="$D" 'BEGIN{r=int((d*2+9)/10); print (r<1)?1:r}')
ffmpeg -v error -y -i "$V" -vf "fps=2,scale=200:-2,tile=10x${ROWS}" -frames:v 1 -q:v 3 "$O/sheet.jpg" &
ffmpeg -v error -y -i "$V" -vf "select='gt(scene,0.3)',metadata=print:file=$O/cuts.txt" -an -f null - &
ffmpeg -v error -y -ss "$START" -i "$V" -frames:v 1 "$O/first.png" &
ffmpeg -v error -y -sseof -0.2 -i "$V" -update 1 "$O/last.png" &
wait

CUTS=$(grep -o 'pts_time:[0-9.]*' "$O/cuts.txt" | cut -d: -f2 | tr '\n' ' ' || true)
echo "Possible visible cuts (s): ${CUTS:-none}"
# Ignore the caption band and the progress bar when comparing the loop frames.
SSIM=$(ffmpeg -hide_banner -i "$O/first.png" -i "$O/last.png" -lavfi "[0]crop=iw:ih*0.6:0:ih*0.36[a];[1]crop=iw:ih*0.6:0:ih*0.36[b];[a][b]ssim" -f null - 2>&1 | grep -o 'All:[0-9.]*' | cut -d: -f2)
echo "Loop match, first vs last frame: $SSIM (1.0 = identical; aim for 0.9 or more)"
ffmpeg -v error -y -i "$O/first.png" -i "$O/last.png" -filter_complex "hstack,scale=1080:-2" "$O/first_last.jpg"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$V" | grep -q .; then
  L=$(ffmpeg -hide_banner -i "$V" -vn -af ebur128=framelog=quiet -f null - 2>&1 | awk '/I:/{print $2; exit}')
  echo "Loudness: $L LUFS (aim for about -14)"
else echo "WARN: no sound track"; fi
rm -f "$O/cuts.txt" "$O/first.png" "$O/last.png"
echo "Now look at: $O/sheet.jpg and $O/first_last.jpg"
