"""Tells Google about new, changed and closed job pages. Run after build.py."""
import hashlib, json, os, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

SITE = "https://www.funispani.co.za"
ROOT = Path(__file__).parent
STATE = ROOT / "indexed.json"  # what Google has already been told

def current_jobs():
    jobs = {}
    for f in (ROOT / "dist" / "jobs").glob("*/index.html"):
        data = re.search(r'<script type="application/ld\+json">(.*?)</script>', f.read_text(encoding="utf-8"), re.S)
        if data:  # sample jobs have no job data
            jobs[f"{SITE}/jobs/{f.parent.name}/"] = hashlib.sha256(data[1].encode()).hexdigest()
    return jobs

def wait_until_live(jobs):
    for _ in range(30):  # up to about 10 minutes
        try:
            req = urllib.request.Request(f"{SITE}/sitemap.xml?t={time.time()}", headers={"User-Agent": "funispani-indexer"})
            xml = urllib.request.urlopen(req, timeout=20).read().decode()
            if set(re.findall(r"<loc>([^<]*/jobs/[^<]*)</loc>", xml)) == set(jobs):
                return
        except OSError as err:
            print(f"Site check failed: {err}")
        time.sleep(20)
    sys.exit("The live site does not match jobs.csv yet. Check the Vercel deployment, then run this again.")

def make_owner(session):
    """Verifies the service account as an owner of the site, using a file in static/."""
    prop = "https://www.googleapis.com/webmasters/v3/sites/" + urllib.parse.quote(SITE + "/", safe="")
    r = session.get(prop, timeout=30)
    if r.status_code == 200 and r.json().get("permissionLevel") == "siteOwner":
        print("Search Console check: siteOwner")
        return
    api = "https://www.googleapis.com/siteVerification/v1/"
    site = {"type": "SITE", "identifier": SITE + "/"}
    r = session.post(api + "token", json={"site": site, "verificationMethod": "FILE"}, timeout=30)
    if r.status_code != 200:
        sys.exit(r.text)
    name = r.json()["token"]
    r = session.post(api + "webResource?verificationMethod=FILE", json={"site": site}, timeout=30)
    if r.status_code != 200:
        print(r.text)
        sys.exit(f"ADD THIS FILE: static/{name}\nWITH THIS LINE IN IT: google-site-verification: {name}\n"
                 "Wait for Vercel to deploy, then run this again.")
    session.put(prop, timeout=30)
    print("The service account is now a verified owner.")

def main():
    key = os.environ.get("GOOGLE_KEY")
    if not key:
        sys.exit("Add the GOOGLE_KEY secret in GitHub first.")
    jobs = current_jobs()
    if not jobs and not STATE.exists():
        sys.exit("No job pages found. Run build.py first.")
    old = json.loads(STATE.read_text()) if STATE.exists() else {}
    changes = [(u, "URL_DELETED") for u in old if u not in jobs]
    changes += [(u, "URL_UPDATED") for u, h in jobs.items() if old.get(u) != h]
    if not changes:
        print("Nothing new to tell Google.")
        return
    wait_until_live(jobs)

    from google.oauth2 import service_account
    from google.auth.transport.requests import AuthorizedSession
    session = AuthorizedSession(service_account.Credentials.from_service_account_info(
        json.loads(key), scopes=["https://www.googleapis.com/auth/" + x for x in ("indexing", "webmasters", "siteverification")]))
    make_owner(session)
    failed = False
    for url, kind in changes[:200]:  # default daily limit
        r = session.post("https://indexing.googleapis.com/v3/urlNotifications:publish",
                         json={"url": url, "type": kind}, timeout=30)
        print(r.status_code, kind, url)
        if r.status_code != 200:
            print(r.text)
            failed = True
            break  # the rest are tried on the next run
        if kind == "URL_DELETED":
            del old[url]
        else:
            old[url] = jobs[url]
        STATE.write_text(json.dumps(old, indent=1, sort_keys=True))
    if failed:
        sys.exit(1)

main()
