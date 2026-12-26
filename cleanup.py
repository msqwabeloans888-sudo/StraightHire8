"""Removes closed jobs from jobs.csv and keeps a copy in jobs_expired.csv."""
import csv, datetime as dt, sys
from pathlib import Path

root = Path(__file__).parent
today = sys.argv[1] if len(sys.argv) > 1 else dt.datetime.now(dt.timezone(dt.timedelta(hours=2))).date().isoformat()
with open(root / "jobs.csv", newline="", encoding="utf-8-sig") as f:
    reader = csv.DictReader(f)
    cols, rows = reader.fieldnames, list(reader)

def expired(row):
    try:
        return dt.date.fromisoformat((row["closes"] or "").strip()) < dt.date.fromisoformat(today)
    except ValueError:
        return False  # keep rows with a bad date so you can fix them

old = [r for r in rows if expired(r)]
if old:
    archive = root / "jobs_expired.csv"
    new_file = not archive.exists()
    with open(archive, "a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, cols, extrasaction="ignore")
        if new_file: w.writeheader()
        w.writerows(old)
    with open(root / "jobs.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, cols)
        w.writeheader()
        w.writerows(r for r in rows if not expired(r))
print(f"Removed {len(old)} closed jobs")
