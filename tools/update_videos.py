import json
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

CHANNEL_ID = "UCZEUJ2SPqIYRyCLvH_OUDEw"
FEED_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
OUTPUT = "videos.js"
NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
}


def fetch_feed():
    for attempt in range(5):
        try:
            req = urllib.request.Request(FEED_URL, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as res:
                return res.read()
        except Exception as e:
            print(f"Attempt {attempt + 1} failed: {e}")
            time.sleep(10 * (attempt + 1))
    return None


def main():
    raw = fetch_feed()
    if raw is None:
        print("Could not fetch feed, keeping existing videos.js")
        return 0

    root = ET.fromstring(raw)
    videos = []
    for entry in root.findall("atom:entry", NS):
        videos.append({
            "id": entry.find("yt:videoId", NS).text,
            "title": entry.find("atom:title", NS).text,
            "published": entry.find("atom:published", NS).text,
        })

    if not videos:
        print("Feed returned no videos, keeping existing videos.js")
        return 0

    videos.sort(key=lambda v: v["published"], reverse=True)
    with open(OUTPUT, "w", encoding="utf-8") as f:
        f.write("window.YOUTUBE_VIDEOS = ")
        f.write(json.dumps(videos, ensure_ascii=False, indent=2))
        f.write(";\n")
    print(f"Saved {len(videos)} videos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
