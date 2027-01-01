"""Compares the live site with a fresh build of this project. Fails if scripts, styles or forms differ."""
import pathlib, re, sys, time, urllib.request

SITE = (sys.argv[1] if len(sys.argv) > 1 else "https://www.funispani.co.za").rstrip("/")
DIST = pathlib.Path("dist")
PAGES = ["index.html", "contact/index.html", "marketfly/index.html"]

def live(path):
    url = f"{SITE}/{urllib.request.quote(path)}?watch={int(time.time())}"
    req = urllib.request.Request(url, headers={"User-Agent": "funispani-site-watch"})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")

def risky(html):
    # Only the parts an attacker would change. Job lists change daily, so plain text is ignored.
    found = re.findall(r"<script(?![^>]*ld\+json)[^>]*>.*?</script>|<iframe[^>]*>|<form[^>]*>|\son[a-z]+=\"[^\"]*\"", html, re.S | re.I)
    return sorted(x.replace("\r", "").strip() for x in found)

problems, checked = [], 0
files = [p.relative_to(DIST).as_posix() for p in DIST.rglob("*") if p.suffix in (".js", ".css")]
for path in sorted(f for f in files if not f.startswith("ai/")) + [p for p in PAGES if (DIST / p).is_file()]:
    mine = (DIST / path).read_text(encoding="utf-8", errors="replace")
    try:
        # Folder pages are served without "index.html"
        theirs = live(path[:-10] if path.endswith("index.html") else path)
    except Exception as err:
        problems.append(f"{path}: could not be loaded ({err})"); continue
    checked += 1
    if path.endswith(".html"):
        same = risky(mine) == risky(theirs)
    else:
        same = mine.replace("\r", "") == theirs.replace("\r", "")
    if not same: problems.append(f"{path}: different on the live site")

print(f"Checked {checked} files.")
if problems:
    print("\n".join(problems)); sys.exit(1)
if not checked: sys.exit("Nothing was checked.")
print("The live site matches the project.")
