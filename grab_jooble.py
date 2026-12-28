"""Adds jobs from Jooble's official API to jobs.csv.
Needs a free key from https://za.jooble.org/api/about in the JOOBLE_KEY environment variable."""
import csv, datetime as dt, html, json, os, re, sys, urllib.request
from pathlib import Path

CSV = Path(__file__).parent / "jobs.csv"
LIMIT = 10  # new jobs per run
DAYS = 14   # Jooble gives no closing date, so a job is removed from the site after this many days
PLACE = "Gauteng"

def clean(text):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", str(text or ""))).split())

def search(key):
    body = json.dumps({"keywords": "", "location": PLACE, "page": 1}).encode()
    req = urllib.request.Request("https://za.jooble.org/api/" + key, body, {"Content-Type": "application/json", "User-Agent": "FuniSpani (www.funispani.co.za)"})
    return json.load(urllib.request.urlopen(req, timeout=30))["jobs"]

def job(found, today):
    title, link = clean(found.get("title")), str(found.get("link") or "")
    if not title or not re.fullmatch(r"https://\S+", link): return None
    pay = clean(found.get("salary"))
    description = "\n\n".join(x for x in (
        f"Salary: {pay}" if pay else "", clean(found.get("snippet")),
        "This is a short summary from Jooble. Open the link to read the full advert and apply.") if x)
    return {"title": title, "company": clean(found.get("company")) or "Employer not named",
            "location": clean(found.get("location")) or PLACE, "province": PLACE, "description": description,
            "email": link, "reference": "", "posted": today.isoformat(),
            "closes": (today + dt.timedelta(days=DAYS)).isoformat(), "source": link,
            "z83": "no", "sample": "no", "open_ended": "yes"}

def same(row):
    return tuple((row.get(k) or "").strip().lower() for k in ("title", "company", "location"))

def main():
    key = os.environ.get("JOOBLE_KEY", "").strip()
    if not key: print("No JOOBLE_KEY set, so Jooble was skipped."); return
    with CSV.open(newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f); rows = list(reader); columns = list(reader.fieldnames)
    if "open_ended" not in columns: columns.append("open_ended")
    try:
        found = search(key)
    except (OSError, ValueError, KeyError) as err:
        sys.exit(f"Jooble request failed: {str(err).replace(key, '***')}")
    have = {same(r) for r in rows} | {r["source"] for r in rows}
    today, added = dt.date.today(), 0
    for item in found:
        if added >= LIMIT: break
        new = job(item, today)
        if not new or new["source"] in have or same(new) in have: continue
        rows.append(new); have |= {new["source"], same(new)}; added += 1
        print("Added:", new["title"])
    if added:
        with CSV.open("w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, columns, extrasaction="ignore"); w.writeheader(); w.writerows(rows)
    print(f"{added} new Jooble job(s) added.")

main()
