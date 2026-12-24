"""Render submitted ADPCM clips as local WAV controls for manual review."""
import argparse
import base64
import html
import io
import json
import re
import struct
import wave
from pathlib import Path

STEPS = (7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37,
         41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173,
         190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658,
         724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066,
         2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894,
         6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818,
         18500, 20350, 22385, 24623, 27086, 29794, 32767)


def wav_bytes(raw):
    index = sample = 0
    pcm = bytearray()
    for byte in raw:
        for code in (byte & 15, byte >> 4):
            step = STEPS[index]
            delta = step >> 3
            for bit, shift in ((4, 0), (2, 1), (1, 2)):
                if code & bit:
                    delta += step >> shift
            sample = max(-32768, min(32767, sample + (-delta if code & 8 else delta)))
            index = max(0, min(88, index + (-1, -1, -1, -1, 2, 4, 6, 8)[code & 7]))
            pcm.extend(struct.pack('<h', sample))
    out = io.BytesIO()
    with wave.open(out, 'wb') as target:
        target.setparams((1, 2, 16000, 0, 'NONE', ''))
        target.writeframes(pcm)
    return out.getvalue()


def controls(clips):
    if not isinstance(clips, dict) or len(clips) > 7:
        raise ValueError('Invalid clip set')
    for key, text in clips.items():
        if not re.fullmatch(r'gun[1-5]|boss(?:[1-9]|1[0-2])\.[a-zA-Z]+', key):
            raise ValueError('Invalid clip name')
        if not isinstance(text, str) or len(text) > 42668:
            raise ValueError('Invalid clip')
        raw = base64.b64decode(text, validate=True)
        if not 160 <= len(raw) <= (8000 if key.startswith('gun') else 32000):
            raise ValueError('Invalid clip size')
        wav = base64.b64encode(wav_bytes(raw)).decode('ascii')
        yield (f'<figure><figcaption>{html.escape(key)} · {len(raw)/8000:.2f} s</figcaption>'
               f'<audio controls preload="none" src="data:audio/wav;base64,{wav}"></audio></figure>')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('body', type=Path, help='One submitted body JSON, obtained privately by a moderator')
    parser.add_argument('output', type=Path, help='New private local HTML preview')
    args = parser.parse_args()
    content = json.loads(args.body.read_text(encoding='utf-8'))
    preview = ''.join(controls(content['clips']))
    with args.output.open('x', encoding='utf-8') as out:
        args.output.chmod(0o600)
        out.write('<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" '
                  'content="default-src \'none\'; media-src data:"><title>Audio review</title>' + preview)
