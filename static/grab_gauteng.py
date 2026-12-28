"""Adds jobs from the Gauteng government job centre to jobs.csv.
Usage: python3 grab_gauteng.py            (latest jobs)
       python3 grab_gauteng.py LINK ...   (only these job pages)"""
import csv, datetime as dt, re, sys, urllib.request
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin

BASE = "https://jobs.gauteng.gov.za/Public/"
CSV = Path(__file__).parent / "jobs.csv"
LIMIT = 10  # new jobs per run

class Text(HTMLParser):
    def __init__(self):
        super().__init__(); self.lines = []; self.links = []; self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"): self.skip += 1
        href = dict(attrs).get("href") or ""
        if "ViewJob.aspx?u=" in href: self.links.append(urljoin(BASE, href))
    def handle_endtag(self, tag):
        if tag in ("script", "style"): self.skip -= 1
    def handle_data(self, data):
        if data.strip() and not self.skip: self.lines.append(" ".join(data.split()))

def read(url):
    req = urllib.request.Request(url, headers={"User-Agent": "FuniSpani job reader (www.funispani.co.za)"})
    page = Text(); page.feed(urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace"))
    return page

def job(url, lines):
    text = "\n".join(lines)
    def field(label):
        m = re.search(label + r"\s*:\s*([^\n]+)", text)
        return m[1].strip() if m else ""
    def section(start, end):
        m = re.search(rf"\n{start}\s*:\s*(.*?)\n{end}\s*:", text, re.S)
        return " ".join(m[1].split()).lstrip("- ") if m else ""
    i = lines.index("Job Details")
    company, title = lines[i + 1], lines[i + 2]
    closes = dt.datetime.strptime(field("Closing Date"), "%d-%m-%Y").date()
    need, duties = section("Requirements", "Duties"), section("Duties", "Notes")
    if not need or not duties: raise ValueError("requirements or duties not found")
    z83 = "Z83" in text
    description = "\n\n".join(x for x in (
        f"Salary: {field('Package')}", f"Centre: {field('Location')}", f"Requirements: {need}", f"Duties: {duties}",
        f"Enquiries: {field('Enquiries')}",
        "Apply online only on the Gauteng job centre. You need a free account there.",
        "Attach a completed Z83 form and your CV, plus anything else the original advert asks for." if z83 else "") if x)
    return {"title": title.title() if title.isupper() else title, "company": "Gauteng " + company,
            "location": field("Location"), "province": "Gauteng", "description": description,
            "email": url, "reference": field("Reference Number"), "posted": dt.date.today().isoformat(),
            "closes": closes.isoformat(), "source": url, "z83": "yes" if z83 else "no", "sample": "no"}

def main():
    with CSV.open(newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f); rows = list(reader); columns = reader.fieldnames
    have = {r["reference"] for r in rows if r["reference"]} | {r["source"] for r in rows}
    links = sys.argv[1:] or read(BASE + "Jobs.aspx").links or read(BASE + "Index.aspx").links
    if not links: sys.exit("No job links found. The site may have changed.")
    added = 0
    for url in dict.fromkeys(links):
        if added >= LIMIT: break
        if url in have or not url.startswith(BASE): continue
        try:
            new = job(url, read(url).lines)
        except (OSError, ValueError, IndexError) as err:
            print(f"Skipped {url}: {err}"); continue
        if new["reference"] in have or new["closes"] < dt.date.today().isoformat(): continue
        rows.append(new); have.add(new["reference"]); added += 1
        print("Added:", new["title"], "closes", new["closes"])
    if added:
        with CSV.open("w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, columns, extrasaction="ignore"); w.writeheader(); w.writerows(rows)
    print(f"{added} new job(s) added.")

main()
