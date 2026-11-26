"""Build a self-contained publish.html from the editable birthday project."""
from pathlib import Path
import base64, re

ROOT = Path(__file__).resolve().parent
index = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "style.css").read_text(encoding="utf-8")
config = (ROOT / "config.js").read_text(encoding="utf-8")
js = (ROOT / "app.js").read_text(encoding="utf-8")

index = index.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")
index = index.replace('<script src="config.js"></script>\n  <script src="app.js"></script>', f"<script>\n{config}\n</script>\n<script>\n{js}\n</script>")
# Embed local photos so publish.html works as a single file.
index = re.sub(r"assets/[\w-]+\.jpg", lambda m: "data:image/jpeg;base64," + base64.b64encode((ROOT / m.group()).read_bytes()).decode() if (ROOT / m.group()).exists() else m.group(), index)
output = ROOT / "publish.html"
output.write_text(index, encoding="utf-8")
print(f"Built {output.name} ({output.stat().st_size:,} bytes)")
