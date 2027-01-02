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
ffmpeg -v error -y -ss "$START" -i "$V" -vf "select=eq(n\,1)" -frames:v 1 "$O/second.png" &
ffmpeg -v error -y -sseof -0.2 -i "$V" -update 1 "$O/last.png" &
wait

CUTS=$(grep -o 'pts_time:[0-9.]*' "$O/cuts.txt" | cut -d: -f2 | tr '\n' ' ' || true)
echo "Possible visible cuts (s): ${CUTS:-none}"
# One row per possible cut: 12 frames around it. A wipe that vanishes, or a jump with nothing covering it, shows at once.
rm -f "$O/cuts.jpg" "$O"/cut_*.png; N=0
for c in $CUTS; do
  N=$((N+1)); [ "$N" -le 20 ] || break
  ffmpeg -v error -y -ss "$(awk -v c="$c" 'BEGIN{s=c-0.1; print (s<0)?0:s}')" -i "$V" -vf "scale=160:-2,tile=12x1" -frames:v 1 "$O/cut_$(printf %02d $N).png" </dev/null
done
if [ "$N" -gt 0 ]; then ffmpeg -v error -y -i "$O/cut_%02d.png" -vf "tile=1x$((N>20?20:N))" -frames:v 1 -q:v 3 "$O/cuts.jpg" </dev/null; rm -f "$O"/cut_*.png; fi
# The jump over the loop is judged against a normal step between two frames: a fast shot changes a lot in every frame.
# The caption band and the progress bar are left out.
ssim() { ffmpeg -hide_banner -i "$1" -i "$2" -lavfi "[0]crop=iw:ih*0.6:0:ih*0.36[a];[1]crop=iw:ih*0.6:0:ih*0.36[b];[a][b]ssim" -f null - 2>&1 </dev/null | grep -o 'All:[0-9.]*' | cut -d: -f2; }
LOOP=$(ssim "$O/last.png" "$O/first.png"); STEP=$(ssim "$O/first.png" "$O/second.png")
VERDICT=$(awk -v l="$LOOP" -v s="$STEP" 'BEGIN{print (l>=0.9 || l>=s-0.06) ? "ok" : "WARN: the loop jumps"}')
echo "Loop: last to first frame $LOOP, normal step $STEP -> $VERDICT"
ffmpeg -v error -y -i "$O/first.png" -i "$O/last.png" -filter_complex "hstack,scale=1080:-2" "$O/first_last.jpg"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$V" | grep -q .; then
  L=$(ffmpeg -hide_banner -i "$V" -vn -af ebur128=framelog=quiet -f null - 2>&1 | awk '/I:/{print $2; exit}')
  echo "Loudness: $L LUFS (aim for about -14)"
else echo "WARN: no sound track"; fi
rm -f "$O/cuts.txt" "$O/first.png" "$O/second.png" "$O/last.png"
echo "Now look at: $O/sheet.jpg, $O/first_last.jpg$([ "$N" -gt 0 ] && echo " and $O/cuts.jpg")"
