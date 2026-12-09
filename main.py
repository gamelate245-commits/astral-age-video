"""Astral Age entrypoint: hand in the 8-still sheet of video.mp4.

Copies keyframes.jpg (made from video.mp4 with the exact commands in
RULES.txt) to /output/entry.png and prints that path.
Standard library only.
"""
import os
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "keyframes.jpg")
if not os.path.isfile(SRC):
    raise SystemExit("keyframes.jpg missing next to main.py")
out = os.path.join(os.environ.get("MAKEFUN_OUTPUT_DIR", "/output"), "entry.png")
shutil.copyfile(SRC, out)
print(out)
print("sheet bytes:", os.path.getsize(out))
