"""Refresh public Shorts metadata; retain last successful data on channel failures."""
import json, re, urllib.request, datetime
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data/youtube-shorts.json'
data = json.loads(OUT.read_text()) if OUT.exists() else {}
def walk(node):
    if isinstance(node, dict):
        for key, value in node.items():
            if key == 'shortsLockupViewModel': yield value
            yield from walk(value)
    elif isinstance(node, list):
        for value in node: yield from walk(value)
for page in sorted((ROOT / 'artists').glob('*/index.html')):
    slug = page.parent.name
    channel = re.search(r'https://www.youtube.com/@[^"<]+', page.read_text()).group()
    try:
        req = urllib.request.Request(channel + '/shorts', headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req, timeout=30).read().decode()
        match = re.search(r'var ytInitialData = (.*?);</script>', html)
        if not match: raise ValueError('YouTube page data unavailable')
        initial = json.loads(match.group(1))
        videos, seen = [], set()
        for item in walk(initial):
            endpoint = item.get('onTap', {}).get('innertubeCommand', {})
            vid = endpoint.get('reelWatchEndpoint', {}).get('videoId', '')
            if not re.fullmatch(r'[A-Za-z0-9_-]{11}', vid) or vid in seen: continue
            seen.add(vid)
            title = item.get('overlayMetadata', {}).get('primaryText', {}).get('content') or item.get('accessibilityText', '').split(',')[0]
            videos.append({'id': vid, 'title': title or 'Shorts'})
            if len(videos) == 6: break
        if not videos: raise ValueError('No Shorts found; retained previous snapshot')
        data[slug] = {'channel': channel, 'updatedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'videos': videos}
        print(slug, len(videos))
    except Exception as error:
        print(slug, str(error))
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
