"""Encode locally synthesized voice; requires imageio-ffmpeg for its bundled binary."""
import concurrent.futures
import pathlib
import subprocess
import sys
import imageio_ffmpeg

source, target = map(pathlib.Path, sys.argv[1:3])
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

def encode(wav):
    subprocess.run([ffmpeg, '-v', 'error', '-y', '-i', str(wav), '-af',
        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.08',
        '-ar', '22050', '-ac', '1', '-b:a', '32k', str(target / (wav.stem + '.mp3'))], check=True)

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(encode, source.glob('*.wav')))
subprocess.run([ffmpeg, '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono',
    '-t', '0.15', '-b:a', '32k', str(target / 'silence.mp3')], check=True)
