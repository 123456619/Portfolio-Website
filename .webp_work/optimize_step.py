import re, base64, hashlib, json, os, time, sys
from io import BytesIO
from PIL import Image

BASE = "/sessions/kind-eager-brown/mnt/Work/Portfolio Website"
SRC = os.path.join(BASE, "index.html")
SKIP_FILE = os.path.join(BASE, ".webp_work", "skip_hashes.json")
STATS_FILE = os.path.join(BASE, ".webp_work", "stats.json")
TIME_BUDGET = 32.0  # seconds, leaving buffer under the 45s tool timeout

t0 = time.time()

if os.path.exists(SKIP_FILE):
    with open(SKIP_FILE) as f:
        skip_hashes = set(json.load(f))
else:
    skip_hashes = set()

if os.path.exists(STATS_FILE):
    with open(STATS_FILE) as f:
        stats = json.load(f)
else:
    stats = {"converted": 0, "skipped_no_gain": 0, "failed": 0,
              "bytes_before": 0, "bytes_after": 0}

with open(SRC, encoding='utf-8') as f:
    html = f.read()

pattern = re.compile(r'data:(image/png|image/jpeg);base64,([A-Za-z0-9+/=]+)')

out_parts = []
last_end = 0
processed_this_run = 0
remaining_matches = 0
changed = False

for m in pattern.finditer(html):
    b64 = m.group(2)
    h = hashlib.md5(b64.encode('ascii')).hexdigest()

    if h in skip_hashes:
        remaining_matches += 1
        continue

    if time.time() - t0 > TIME_BUDGET:
        remaining_matches += 1
        continue

    out_parts.append(html[last_end:m.start()])
    orig_bytes = len(b64) * 3 // 4

    try:
        raw = base64.b64decode(b64)
        img = Image.open(BytesIO(raw))
        img.load()
        has_alpha = img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info)
        img_conv = img.convert('RGBA') if has_alpha else img.convert('RGB')

        buf = BytesIO()
        img_conv.save(buf, format='WEBP', quality=82, method=6)
        new_bytes = buf.getvalue()

        if len(new_bytes) < orig_bytes:
            new_b64 = base64.b64encode(new_bytes).decode('ascii')
            out_parts.append(f'data:image/webp;base64,{new_b64}')
            stats["converted"] += 1
            stats["bytes_before"] += orig_bytes
            stats["bytes_after"] += len(new_bytes)
            changed = True
        else:
            out_parts.append(m.group(0))
            skip_hashes.add(h)
            stats["skipped_no_gain"] += 1
            stats["bytes_before"] += orig_bytes
            stats["bytes_after"] += orig_bytes
    except Exception:
        out_parts.append(m.group(0))
        skip_hashes.add(h)
        stats["failed"] += 1
        stats["bytes_before"] += orig_bytes
        stats["bytes_after"] += orig_bytes

    last_end = m.end()
    processed_this_run += 1

out_parts.append(html[last_end:])
new_html = ''.join(out_parts)

if changed:
    with open(SRC, 'w', encoding='utf-8') as f:
        f.write(new_html)

with open(SKIP_FILE, 'w') as f:
    json.dump(sorted(skip_hashes), f)
with open(STATS_FILE, 'w') as f:
    json.dump(stats, f)

print(f"this run processed: {processed_this_run}, remaining (not yet touched this run): {remaining_matches}")
print(f"elapsed: {time.time()-t0:.1f}s")
print(json.dumps(stats, indent=2))
print(f"DONE={remaining_matches == 0}")
