#!/usr/bin/env bash
# Rebuild the "how it works" video, the Reel and the two 8 s loops.
# Needs: python3, node with Playwright, ffmpeg. Music file: Mixkit track 225 "Soulful Serenity"
# (https://assets.mixkit.co/music/225/225.mp3, Mixkit Stock Music Free License) saved as music.mp3 here.
set -euo pipefail
cd "$(dirname "$0")"
python3 build_film.py
T=$(mktemp -d)
node render.cjs wide "$T/wide" & node render.cjs reel "$T/reel" & wait
node render.cjs reel "$T/lp" price & node render.cjs reel "$T/lt" trust & wait
ffmpeg -loglevel error -y -i vo/vo1.mp3 -i vo/vo2.mp3 -i vo/vo3.mp3 -i vo/vo4.mp3 -i vo/vo5.mp3 -i vo/vo6.mp3 -i music.mp3 -filter_complex "\
[0]adelay=600|600[a0];[1]adelay=4400|4400[a1];[2]adelay=10900|10900[a2];[3]adelay=16700|16700[a3];[4]adelay=24300|24300[a4];[5]adelay=32300|32300[a5];\
[a0][a1][a2][a3][a4][a5]amix=inputs=6:normalize=0,aformat=channel_layouts=stereo,apad,atrim=0:41.5,volume=1.15[vo];\
[6]atrim=0:41.5,asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo,volume='if(between(t,0.35,37.4),0.13,0.32)':eval=frame,afade=t=in:d=0.6,afade=t=out:st=39.5:d=2[mu];\
[vo][mu]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[out]" -map "[out]" -c:a pcm_s16le "$T/mix.wav"
V="-c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart"
ffmpeg -loglevel error -y -framerate 30 -i "$T/wide/f%05d.jpg" -i "$T/mix.wav" $V -c:a aac -b:a 160k -shortest ../../assets/video/how-it-works.mp4
ffmpeg -loglevel error -y -framerate 30 -i "$T/reel/f%05d.jpg" -i "$T/mix.wav" $V -c:a aac -b:a 160k -shortest ../social/how-it-works-reel-1080x1920.mp4
for l in price trust; do d="$T/l${l:0:1}"
  ffmpeg -loglevel error -y -framerate 30 -i "$d/f%05d.jpg" -vf "fps=15,scale=540:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" -loop 0 ../social/loop-$l.gif
  ffmpeg -loglevel error -y -framerate 30 -i "$d/f%05d.jpg" -ss 30 -t 8 -i music.mp3 $V -af "afade=t=in:d=0.5,afade=t=out:st=7.2:d=0.8,volume=0.5,aresample=48000" -c:a aac -b:a 160k -shortest ../social/loop-$l-1080x1920.mp4
done
rm -rf "$T"; echo done
