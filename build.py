"""Builds the Funi Spani website from jobs.csv into the dist folder."""
import csv, datetime as dt, html, json, os, re, shutil
from pathlib import Path
from urllib.parse import quote

_host = os.environ.get("VERCEL_PROJECT_PRODUCTION_URL")
SITE = f"https://{_host}" if _host else "https://funispani.co.za"
ROOT = Path(__file__).parent
OUT = ROOT / "dist"
TODAY = dt.datetime.now(dt.timezone(dt.timedelta(hours=2))).date()
e = html.escape

def page(path, title, body, desc="Find jobs and apply yourself. Free, no login.", head=""):
    doc = f"""<!doctype html><html lang="en-ZA"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="stylesheet" href="/style.css">{head}</head><body>
<header><a class="logo" href="/"><img src="/logo.png" alt="Funi Spani" width="720" height="263"></a><nav><a href="/">Home</a><a href="/tools/">Free tools</a><a href="/safety/">Stay safe</a></nav></header>
<main>{body}</main>
<aside class="ads left" aria-label="Advertisements"><a class="ad" href="https://wa.me/27672840981" target="_blank" rel="sponsored noopener" aria-label="Munchie-Munchie puppet show on WhatsApp"><img src="/ad-puppet.jpg" alt="Munchie-Munchie puppet show"></a><a class="ad" href="https://wa.me/27834646989" target="_blank" rel="sponsored noopener" aria-label="XD Easy on WhatsApp"><img src="/ad-xdeasy.jpg" alt="XD Easy sales and marketing"></a><a class="ad" href="https://www.coverking.co.za" target="_blank" rel="sponsored noopener" aria-label="Cover King website"><img src="/ad-coverking.jpg" alt="Cover King custom seat covers"></a></aside>
<aside class="ads right" aria-label="Advertisement"><a class="ad" id="slides" href="https://www.beyondstars.co.za" target="_blank" rel="sponsored noopener" aria-label="Beyond Stars wedding photography"><img src="/ad-slide1.jpg" alt="Beyond Stars wedding special" class="on"><img src="/ad-slide2.jpg" alt="Beyond Stars wedding special"><img src="/ad-slide3.jpg" alt="Beyond Stars wedding special"></a></aside>
<script src="/ads.js"></script>
<footer>Applying is free. Never pay anyone for a job.<br><br>© 2026 funispani<br>Made in Ekurhuleni, South Africa</footer></body></html>"""
    target = OUT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(doc, encoding="utf-8")

def load():
    jobs, seen = [], set()
    with open(ROOT / "jobs.csv", newline="", encoding="utf-8-sig") as f:
        for n, row in enumerate(csv.DictReader(f), start=2):
            j = {k: (v or "").strip() for k, v in row.items()}
            try:
                for k in ("title", "company", "location", "province", "description", "email", "posted", "closes"):
                    if not j[k]: raise ValueError(f"missing {k}")
                if not re.fullmatch(r"[^@\s?&]+@[^@\s?&]+\.[^@\s?&]+", j["email"]): raise ValueError("bad email")
                j["sample"] = j["sample"].lower() == "yes"
                if not j["sample"] and not j["source"].startswith("https://"): raise ValueError("source must be an https link to the advert")
                closes = dt.date.fromisoformat(j["closes"]); dt.date.fromisoformat(j["posted"])
            except (ValueError, KeyError) as err:
                print(f"Skipped row {n}: {err}"); continue
            if closes < TODAY: continue
            slug = re.sub(r"[^a-z0-9]+", "-", f'{j["title"]} {j["company"]} {j["location"]} {j["reference"]}'.lower()).strip("-")[:100]
            while slug in seen: slug += "-2"
            seen.add(slug); j["slug"] = slug; jobs.append(j)
    return sorted(jobs, key=lambda j: j["closes"])

def apply_box(j, mail, subject, message, z83):
    need = 'your CV and a completed, signed <a href="https://www.gov.za/documents">Z83 form</a>' if z83 else "your CV"
    gmail = f'https://mail.google.com/mail/?view=cm&fs=1&to={quote(j["email"])}&su={quote(subject)}&body={quote(message)}'
    android = f'intent:{mail[len("mailto:"):]}#Intent;scheme=mailto;package=com.google.android.gm;end'
    ios = f'googlegmail:///co?to={quote(j["email"])}&subject={quote(subject)}&body={quote(message)}'
    return f"""<div id="apply">
<a class="btn" href="{e(mail)}">Apply</a>
<p><b>Your email opens with everything filled in.</b> Attach {need}, then press Send.</p>
<p>Nothing opened? <a id="gmail" href="{e(gmail)}" data-android="{e(android)}" data-ios="{e(ios)}" target="_blank" rel="noopener">Apply with Gmail</a>, or email <b>{e(j["email"])}</b> with the subject <b>{e(subject)}</b>.</p>
</div>
<script>(function(){{
const a=document.getElementById("gmail"),u=navigator.userAgent;
const app=/Android/i.test(u)?a.dataset.android:/iPhone|iPad|iPod/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?a.dataset.ios:"";
if(app){{a.href=app;a.removeAttribute("target")}}
}})();</script>"""

def job_page(j):
    ref = f' (Ref: {j["reference"]})' if j["reference"] else ""
    subject = f'Application: {j["title"]}{ref}'
    z83 = j.get("z83", "").lower() == "yes"
    attached = "My completed Z83 form and CV are attached" if z83 else "My CV is attached"
    time = j.get("closes_time") or "23:59"
    message = f'Good day,\r\n\r\nI am applying for the {j["title"]} position{ref}. {attached}.\r\n\r\nKind regards,\r\n'
    mail = f'mailto:{quote(j["email"], safe="@")}?subject={quote(subject)}&body={quote(message)}'
    head, notice = "", ""
    if j["sample"]:
        head = '<meta name="robots" content="noindex">'
        notice = '<p class="warn">SAMPLE ONLY. This is not a real job.</p>'
    else:
        data = {"@context": "https://schema.org", "@type": "JobPosting", "title": j["title"],
                "description": e(j["description"]), "datePosted": j["posted"], "validThrough": f'{j["closes"]}T{time}:00+02:00',
                "hiringOrganization": {"@type": "Organization", "name": j["company"]},
                "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": j["location"], "addressRegion": j["province"], "addressCountry": "ZA"}}}
        head = '<script type="application/ld+json">' + json.dumps(data).replace("<", "\\u003c") + "</script>"
    source = f'<p><a href="{e(j["source"])}" rel="nofollow noopener">Read the original advert</a></p>' if j["source"].startswith("https://") else ""
    top = '<p style="text-align:center;margin-top:28px"><a href="#top" class="btn" style="display:inline-block;width:auto;padding:10px 22px">&#8593; Back to top</a></p>' if len(j["description"]) > 900 else ""
    apply = apply_box(j, mail, subject, message, z83)
    body = f"""{notice}<h1>{e(j["title"])}</h1><p><b>{e(j["company"])}</b><br>{e(j["location"])}, {e(j["province"])}<br>Closes {e(j["closes"])}{" at " + e(j["closes_time"]) if j.get("closes_time") else ""}{e(ref)}</p>
{apply}
<p class="pre">{e(j["description"])}</p>{source}
{top}
<script>if(new Date()>new Date("{j["closes"]}T{time}:00+02:00"))document.getElementById("apply").textContent="This job has closed."</script>"""
    page(f'jobs/{j["slug"]}/index.html', f'{j["title"]} in {j["location"]} | Funi Spani', body, f'{j["title"]} at {j["company"]}. Closes {j["closes"]}.', head)

CDN = "https://cdnjs.cloudflare.com/ajax/libs/"
TOOLS = [("jpg-to-pdf", "jpg", "JPG to PDF", "Turn photos of your documents into one PDF.", ".jpg,.jpeg,.png", "pdf-lib/1.17.1/pdf-lib.min.js"),
         ("pdf-to-docx", "pdf", "PDF to Word", "Copies the text into a Word file. Layout and pictures are not kept, and scans will not work.", ".pdf", "pdf.js/3.11.174/pdf.min.js jszip/3.10.1/jszip.min.js"),
         ("docx-to-pdf", "docx", "Word to PDF", "For .docx files. The layout may differ from Word, so check the preview.", ".docx", "mammoth/1.8.0/mammoth.browser.min.js")]

PHOTO = """<div class="center"><p><a href="/">&larr; Back home</a> &nbsp;·&nbsp; <a href="/tools/">All tools</a></p><h1>Photo editor</h1><p>Edit a photo and add your logo. Nothing is uploaded to us.</p>
<div id="drop"><h2>Select your photo</h2><p>or drop it here.</p><button type="button" class="btn" id="pick">Select Photo</button></div>
<input type="file" id="file" accept="image/*" hidden><input type="file" id="logofile" accept="image/*" hidden>
<div id="edit" hidden><canvas id="view"></canvas>
<div class="row"><button class="btn" id="bg">AI: remove background</button><button class="btn" id="rotate">Rotate</button><button class="btn" id="addlogo">Add logo</button><button class="btn" id="nologo">Remove logo</button></div>
<label><input type="checkbox" id="auto"> Auto enhance</label> <label><input type="checkbox" id="white"> White background</label>
<label>Brightness<input type="range" id="bright" min="-80" max="80" value="0"></label><label>Contrast<input type="range" id="contrast" min="-50" max="80" value="0"></label><label>Colour<input type="range" id="sat" min="0" max="200" value="100"></label><label>Logo size<input type="range" id="size" min="5" max="90" value="25"></label><label>Logo strength<input type="range" id="fade" min="10" max="100" value="100"></label>
<button class="btn" id="save">Save to my phone</button><div class="row"><button class="btn" id="reset">Reset</button><button class="btn" id="new">New photo</button></div></div>
<p id="msg" role="status"></p></div><script src="/editor.js"></script>"""

def tool_pages():
    page("tools/photo-editor/index.html", "Photo editor | Funi Spani", PHOTO, "Edit photos and add your logo on your own phone.")
    cards = ""
    for slug, key, name, info, accept, libs in TOOLS:
        cards += f'<a class="btn tool" href="/tools/{slug}/">{name}</a>'
        many = " multiple" if key == "jpg" else ""
        preview = '<div id="doc"></div>' if key == "docx" else ""
        scripts = "".join(f'<script src="{CDN}{x}"></script>' for x in libs.split())
        page(f"tools/{slug}/index.html", f"{name} | Funi Spani", f'''<div data-tool="{key}" class="center noprint"><p><a href="/">&larr; Back home</a> &nbsp;·&nbsp; <a href="/tools/">All tools</a></p><h1>{name}</h1><p>{info} Your file stays on your device.</p>
<div id="drop"><svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a5 5 0 0 1-.5-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9M12 20v-9m-4 4 4-4 4 4"/></svg>
<h2>Select your file to convert</h2><p>or drop your file here.</p>
<div class="split"><button type="button" class="btn" id="pick">Select File</button><details id="more"><summary class="btn" aria-label="More ways to add a file">&#9662;</summary>
<div class="menu"><button type="button" id="local">From my device</button><button type="button" id="url">By URL</button></div></details></div>
<p id="name"></p></div>
<input id="file" type="file" accept="{accept}" hidden{many}><button class="btn" id="go" type="button" hidden>Convert</button><p id="msg" role="status"></p><div id="out"></div></div>{preview}
{scripts}<script src="/tools.js"></script>''', info)
    page("tools/index.html", "Free tools | Funi Spani", f'<div class="center"><p><a href="/">&larr; Back home</a></p><h1>Free tools</h1><a class="btn tool" href="/tools/photo-editor/">Photo editor</a>{cards}</div>')

def main():
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(ROOT / "static", OUT)
    jobs = load()
    items = ""
    for j in jobs:
        job_page(j)
        tag = '<em>SAMPLE</em> ' if j["sample"] else ""
        items += f'<li data-p="{e(j["province"])}" data-c="{j["closes"]}">{tag}<a href="/jobs/{j["slug"]}/">{e(j["title"])}</a><br>{e(j["company"])} · {e(j["location"])} · closes {j["closes"]}</li>'
    options = "".join(f"<option>{e(p)}</option>" for p in sorted({j["province"] for j in jobs}))
    page("index.html", "Funi Spani | Find a job and apply yourself", f"""<div id="banner" data-slides><div class="hero on"><h1>Find a job. Apply yourself.</h1>
<p>No recruiter, no login, no fees.</p></div>
<a class="bn" href="https://www.beyondstars.co.za" target="_blank" rel="sponsored noopener"><img src="/bn-wedding.jpg" alt="Beyond Stars wedding photography"></a><a class="bn" href="https://wa.me/27834646989" target="_blank" rel="sponsored noopener"><img src="/bn-xdeasy.jpg" alt="XD Easy on WhatsApp"></a><a class="bn" href="https://wa.me/27672840981" target="_blank" rel="sponsored noopener"><img src="/bn-puppet.jpg" alt="Munchie-Munchie puppet show on WhatsApp"></a><a class="bn ck" href="https://www.coverking.co.za" target="_blank" rel="sponsored noopener"><img src="/ad-coverking.jpg" alt="Cover King custom seat covers"></a></div>
<input id="q" type="search" placeholder="Search job or town" aria-label="Search jobs">
<select id="p" aria-label="Province"><option value="">All provinces</option>{options}</select>
<ul id="list">{items}</ul><p id="none" hidden>No jobs match. Try another word.</p><script src="/search.js"></script>""")
    page("safety/index.html", "Stay safe | Funi Spani", """<div class="center"><p><a href="/">&larr; Back home</a></p><h1>Stay safe</h1>
<img src="/safety.jpg" width="720" height="480" alt="Cartoon of a masked thief with a laptop holding a bank card" style="display:block;width:100%;max-width:420px;height:auto;margin:0 auto 16px;border-radius:14px"><ul>
<li>Never pay to apply, to be interviewed or to get a job.</li>
<li>Check the advert on the employer's own website.</li>
<li>Do not send bank details or your PIN with a CV.</li></ul>
<h2>Your privacy</h2><p>The free tools run on your phone or computer. We do not receive or store your files. Applications go from your email straight to the employer.</p></div>""")
    tool_pages()
    urls = ["/", "/safety/", "/tools/", "/tools/photo-editor/"] + [f"/tools/{t[0]}/" for t in TOOLS] + [f'/jobs/{j["slug"]}/' for j in jobs if not j["sample"]]
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{SITE}{u}</loc></url>" for u in urls) + "</urlset>")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    page("404.html", "Not found | Funi Spani", '<h1>That job may have closed</h1><p><a href="/">See open jobs</a></p>')
    print(f"Built {len(jobs)} open jobs")

main()
