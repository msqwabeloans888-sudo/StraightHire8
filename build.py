"""Builds the Funi Spani website from jobs.csv into the dist folder."""
import base64, csv, datetime as dt, hashlib, html, io, json, os, re, shutil, tarfile, urllib.request
from pathlib import Path
from urllib.parse import quote

SITE = "https://www.funispani.co.za"
ROOT = Path(__file__).parent
OUT = ROOT / "dist"
TODAY = dt.datetime.now(dt.timezone(dt.timedelta(hours=2))).date()
e = html.escape
# Put your public contact details here. They appear on the Contact page.
CONTACT_EMAIL = "info@funispani.co.za"
CONTACT_PHONE = "061 441 9809"
CONTACT_ADDRESS = "Sontonga Street, Ekurhuleni, South Africa"
CONTACT_WHATSAPP = ""  # international format, digits only, e.g. 27821234567

GTM_ID = "GTM-52H4XW4N"
GTM_HEAD = """<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied"});
try{if(localStorage.getItem("cookies")==="yes")gtag("consent","update",{ad_storage:"granted",ad_user_data:"granted",ad_personalization:"granted",analytics_storage:"granted"})}catch(e){}</script>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','%s');</script>
<!-- End Google Tag Manager -->""" % GTM_ID
GTM_BODY = f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'

# Replace with the "Ask for reviews" link from your Google Business Profile.
GOOGLE_REVIEW_URL = "https://www.google.com/search?sca_esv=0d4a969c0788d035&sxsrf=AKL5yDi44w4P6e9L3-UyZaTPiWOjIGbNKA:1798325808035&kgmid=/g/11_1gsxs8c&q=Funispani&shem=dlvs1,epsd1,esd2e,ltae,rimspwouoe,sdpie&shndl=30&source=sh/x/loc/uni/m1/1&kgs=4960b6a1471c6331&utm_source=dlvs1,epsd1,esd2e,ltae,rimspwouoe,sdpie,sh/x/loc/uni/m1/1#"

def page(path, title, body, desc="Find jobs and apply yourself. Free, no login.", head=""):
    url = SITE + "/" + path.removesuffix("index.html")
    if path != "404.html":
        head += f'<link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/icon-512.png?v=2">'
    doc = f"""<!doctype html><html lang="en-ZA"><head>
{GTM_HEAD}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png?v=2"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2"><link rel="manifest" href="/site.webmanifest?v=2"><meta name="theme-color" content="#08402d"><link rel="stylesheet" href="/style.css">{head}</head><body>
{GTM_BODY}
<header><a class="logo" href="/"><img src="/logo.png" alt="Funi Spani" width="720" height="263"></a><nav><a href="/">Home</a><a href="/tools/">Free tools</a><a href="/safety/">Stay safe</a><button type="button" id="rate" aria-haspopup="dialog"><img src="/rate-us.png" alt="Rate us" width="240" height="125"></button></nav></header>
<main{"" if path == "index.html" else ' class="center"'}>{body}</main>
<aside class="ads left" aria-label="Advertisements"><a class="ad" href="https://wa.me/27672840981" target="_blank" rel="sponsored noopener" aria-label="Munchie-Munchie puppet show on WhatsApp"><img src="/ad-puppet.jpg" alt="Munchie-Munchie puppet show"></a><a class="ad" href="https://wa.me/27834646989" target="_blank" rel="sponsored noopener" aria-label="XD Easy on WhatsApp"><img src="/ad-xdeasy.jpg" alt="XD Easy sales and marketing"></a><a class="ad" href="https://www.coverking.co.za" target="_blank" rel="sponsored noopener" aria-label="Cover King website"><img src="/ad-coverking.jpg" alt="Cover King custom seat covers"></a></aside>
<aside class="ads right" aria-label="Advertisement"><a class="ad" id="slides" href="https://www.beyondstars.co.za" target="_blank" rel="sponsored noopener" aria-label="Beyond Stars wedding photography"><img src="/ad-slide1.jpg" alt="Beyond Stars wedding special" class="on"><img src="/ad-slide2.jpg" alt="Beyond Stars wedding special"><img src="/ad-slide3.jpg" alt="Beyond Stars wedding special"></a></aside>
<script src="/ads.js"></script>
<footer>Applying is free. Never pay anyone for a job.<br><br><a href="/about/">About</a> · <a href="/contact/">Contact</a> · <a href="/privacy/">Privacy policy</a> · <a href="#" id="cookie-settings">Cookie settings</a> · <a href="/terms/">Terms of service</a><br><br>© 2026 funispani<br>Made in Ekurhuleni, South Africa</footer>
<dialog id="review" aria-labelledby="rtitle"><button type="button" class="x" aria-label="Close">&times;</button>
<p class="five" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</p><h2 id="rtitle">Rate us on Google</h2>
<a class="btn" id="greview" href="{e(GOOGLE_REVIEW_URL)}" target="_blank" rel="noopener">Continue to Google</a>
<p class="small">You’ll be redirected to Google in a new window to write your review. Funi Spani stays open.</p></dialog><script src="/rate.js"></script>
<div id="cookies" role="region" aria-label="Cookie notice" hidden><div><strong>Cookie Notification</strong>
<p>We use cookies to give you a better experience, analyse site traffic and better serve advertising. By clicking “Got it”, you consent to our use of cookies as set out in our <a href="/privacy/">Privacy Policy</a>.</p></div>
<div class="actions"><button type="button" class="no" data-choice="no">Decline</button><button type="button" data-choice="yes">Got it</button></div></div>
<script src="/cookies.js"></script></body></html>"""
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
                if not j["sample"] and j["source"] != "direct" and not j["source"].startswith("https://"): raise ValueError("source must be an https link to the advert")
                closes = dt.date.fromisoformat(j["closes"]); dt.date.fromisoformat(j["posted"])
            except (ValueError, KeyError) as err:
                print(f"Skipped row {n}: {err}"); continue
            if closes < TODAY: continue
            slug = re.sub(r"[^a-z0-9]+", "-", f'{j["title"]} {j["company"]} {j["location"]} {j["reference"]}'.lower()).strip("-")[:100]
            while slug in seen: slug += "-2"
            seen.add(slug); j["slug"] = slug; jobs.append(j)
    return sorted(jobs, key=lambda j: j["closes"])

# Paste your reCAPTCHA v2 "I'm not a robot" SITE key between the quotes. Never put the secret key here.
RECAPTCHA_SITE_KEY = "6LfpzFEuAAAAAPYtj8ZApPZZm2B9j_E3ejXKbZIu"
CAPTCHA = f'<script src="/captcha.js" data-key="{e(RECAPTCHA_SITE_KEY)}"></script>' if RECAPTCHA_SITE_KEY else ""

def apply_box(j, mail, subject, message, z83):
    need = 'your CV and a completed, signed <a href="/Z83-form.pdf" download>Z83 form (download PDF)</a>' if z83 else "your CV"
    gmail = f'https://mail.google.com/mail/?view=cm&fs=1&to={quote(j["email"])}&su={quote(subject)}&body={quote(message)}'
    android = f'intent:{mail[len("mailto:"):]}#Intent;scheme=mailto;package=com.google.android.gm;end'
    ios = f'googlegmail:///co?to={quote(j["email"])}&subject={quote(subject)}&body={quote(message)}'
    app = f'data-android="{e(android)}" data-ios="{e(ios)}" target="_blank" rel="noopener"'
    inner = f"""<a class="btn" href="{e(gmail)}" {app}>Apply</a>
<p><b>Your email opens with everything filled in.</b> Attach {need}, then press Send.</p>
<p>Nothing opened? <a id="gmail" href="{e(gmail)}" {app}>Apply with Gmail</a>, <a href="{e(mail)}">use another email app</a>, or email <b>{e(j["email"])}</b> with the subject <b>{e(subject)}</b>.</p>"""
    if RECAPTCHA_SITE_KEY:
        hidden = base64.b64encode(inner.replace(">Apply</a>", ">Open my email</a>", 1).encode()).decode()
        inner = f'<button type="button" class="btn" id="gate">Apply</button><div id="ways" data-h="{hidden}" hidden></div>'
    return f"""<div id="apply">
{inner}
</div>
<script>(window.fixGmail=function(){{
const u=navigator.userAgent;
document.querySelectorAll("#apply a[data-android]").forEach(a=>{{
const app=/Android/i.test(u)?a.dataset.android:/iPhone|iPad|iPod/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?a.dataset.ios:"";
if(app){{a.href=app;a.removeAttribute("target")}}
}})}})();</script>{CAPTCHA}"""

def closing(j):
    if j.get("open_ended") == "yes": return "No closing date given"
    return f'Closes {e(j["closes"])}' + (f' at {e(j["closes_time"])}' if j.get("closes_time") else "")

def job_page(j):
    ref = f' (Ref: {j["reference"]})' if j["reference"] else ""
    subject = j.get("subject") or f'Application: {j["title"]}{ref}'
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
                "description": e(j["description"]).replace("\n", "<br>"), "datePosted": j["posted"], **({} if j.get("open_ended") == "yes" else {"validThrough": f'{j["closes"]}T{time}:00+02:00'}),
                "hiringOrganization": {"@type": "Organization", "name": j["company"]},
                "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": j["location"], "addressRegion": j["province"], "addressCountry": "ZA"}}}
        head = '<script type="application/ld+json">' + json.dumps(data).replace("<", "\\u003c") + "</script>"
    source = f'<p><a href="{e(j["source"])}" rel="nofollow noopener">Read the original advert</a></p>' if j["source"].startswith("https://") else ""
    top = '<p style="text-align:center;margin-top:28px"><a href="#top" class="btn" style="display:inline-block;width:auto;padding:10px 22px">&#8593; Back to top</a></p>' if len(j["description"]) > 900 else ""
    apply = apply_box(j, mail, subject, message, z83)
    body = f"""{notice}<h1>{e(j["title"])}</h1><p><b>{e(j["company"])}</b><br>{e(j["location"])}, {e(j["province"])}<br>{closing(j)}{e(ref)}</p>
{apply}
<p class="pre">{e(j["description"])}</p>{source}
{top}
<script>if(new Date()>new Date("{j["closes"]}T{time}:00+02:00"))document.getElementById("apply").textContent="This job has closed."</script>"""
    page(f'jobs/{j["slug"]}/index.html', f'{j["title"]} in {j["location"]} | Funi Spani', body, f'{j["title"]} at {j["company"]} in {j["location"]}, {j["province"]}. {closing(j)}. Apply by email by email, free.', head)

CDN = "https://cdnjs.cloudflare.com/ajax/libs/"
TOOLS = [("jpg-to-pdf", "jpg", "JPG to PDF", "Turn photos of your documents into one PDF.", ".jpg,.jpeg,.png", "pdf-lib/1.17.1/pdf-lib.min.js"),
         ("pdf-to-docx", "pdf", "PDF to Word", "Copies the text into a Word file. Layout and pictures are not kept, and scans will not work.", ".pdf", "pdf.js/3.11.174/pdf.min.js jszip/3.10.1/jszip.min.js"),
         ("docx-to-pdf", "docx", "Word to PDF", "For .docx files. The layout may differ from Word, so check the preview.", ".docx", "mammoth/1.8.0/mammoth.browser.min.js")]

PHOTO = """<div class="center"><p><a href="/">&larr; Back home</a> &nbsp;·&nbsp; <a href="/tools/">All tools</a></p><h1>Photo editor</h1><p>Edit a photo and add your logo. Nothing is uploaded to us.</p>
<div id="drop"><h2>Select your photo</h2><p>or drop it here.</p><button type="button" class="btn" id="pick">Select Photo</button></div>
<input type="file" id="file" accept="image/*" hidden><input type="file" id="logofile" accept="image/*" hidden>
<div id="edit" hidden><div id="stage"><canvas id="view"></canvas><p id="busy" role="status"></p></div>
<div class="row"><button class="btn" id="bg">AI: remove background</button><button class="btn" id="rotate">Rotate</button><button class="btn" id="addlogo">Add logo</button><button class="btn" id="nologo">Remove logo</button></div>
<div class="row"><button class="btn" id="erase" aria-pressed="false">Erase</button><button class="btn" id="restore" aria-pressed="false">Restore</button></div>
<label>Brush size<input type="range" id="brush" min="2" max="20" value="6"></label>
<label><input type="checkbox" id="auto"> Auto enhance</label> <label><input type="checkbox" id="white"> White background</label>
<label>Brightness<input type="range" id="bright" min="-80" max="80" value="0"></label><label>Contrast<input type="range" id="contrast" min="-50" max="80" value="0"></label><label>Colour<input type="range" id="sat" min="0" max="200" value="100"></label><label>Logo size<input type="range" id="size" min="5" max="90" value="25"></label><label>Logo strength<input type="range" id="fade" min="10" max="100" value="100"></label>
<button class="btn" id="save">Save to my device</button><div class="row"><button class="btn" id="reset">Reset</button><button class="btn" id="new">New photo</button></div></div>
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
{scripts}{CAPTCHA}<script src="/tools.js"></script>''', info)
    page("tools/index.html", "Free tools | Funi Spani", f'<div class="center"><p><a href="/">&larr; Back home</a></p><h1>Free tools</h1><a class="btn tool" href="/tools/photo-editor/">Photo editor</a>{cards}</div>')

def info_pages():
    cookies = "We use Google Tag Manager to load Google and other measurement tools. These may set cookies and collect your IP address, device details and pages visited. You can block or delete cookies in your browser."
    if RECAPTCHA_SITE_KEY:
        cookies += ' When you press Apply or Convert, we load Google reCAPTCHA to block bots. Google may set cookies and collect device and usage data under its <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://policies.google.com/terms">Terms</a>.'
    def add(slug, title, desc, body):
        page(f"{slug}/index.html", f"{title} | Funi Spani", f'<p><a href="/">&larr; Back home</a></p><h1>{title}</h1>{body}', desc)
    add("about", "About us", "Funi Spani lists jobs in South Africa that you apply for yourself, for free.", """
<p>Funi Spani is a free job site made in Ekurhuleni, South Africa. We list job adverts so you can apply by email using the address in the advert, with no login or fee.</p>
<p>We do not employ people or choose who is hired. Always check the original advert before you apply.</p>
<p>We also offer free tools for your documents and photos. The site is paid for by adverts.</p>""")
    ways = ""
    if CONTACT_PHONE: ways += f'<p>Call: <a href="tel:+27{CONTACT_PHONE.replace(" ", "")[1:]}">{e(CONTACT_PHONE)}</a></p>'
    if CONTACT_EMAIL: ways += f'<p>Email: <a href="mailto:{e(CONTACT_EMAIL)}">{e(CONTACT_EMAIL)}</a></p>'
    if CONTACT_WHATSAPP: ways += f'<p>WhatsApp: <a href="https://wa.me/{e(CONTACT_WHATSAPP)}">+{e(CONTACT_WHATSAPP)}</a></p>'
    if CONTACT_ADDRESS: ways += f"<p>Address: {e(CONTACT_ADDRESS)}</p>"
    add("contact", "Contact us", "Contact Funi Spani about a job advert, advertising or your privacy.", (ways or "<p>Our contact details are coming soon.</p>") + """
<p>Contact us to report a suspicious or incorrect advert, to advertise, or with a privacy question.</p>
<p>We cannot tell you the status of an application. Ask the employer named in the advert.</p>""")
    add("privacy", "Privacy policy", "How Funi Spani handles your information.", f"""
<p>Last updated: 27 December 2026. Funi Spani, Ekurhuleni, South Africa, runs this website.</p>
<h2>What we collect</h2><p>There are no accounts or sign-up forms. {cookies} Our hosting company may log technical details such as your IP address, browser and pages visited, to run and protect the site.</p>
<h2>Job applications</h2><p>Applications go from your own email to the employer. We do not receive them. The employer decides how your information is used.</p>
<h2>Free tools</h2><p>Your files are processed on your own device and are not uploaded to us. The tools download software from cdnjs and jsDelivr, and the background remover downloads its AI model from Hugging Face. These services can see your IP address. If you add a file by URL, your browser contacts that website.</p>
<h2>Adverts and links</h2><p>Adverts and links open other websites, Gmail or WhatsApp. Their own privacy policies apply. If we add an advertising service that uses cookies, we will update this page first.</p>
<h2>Cookie notice</h2><p>We use Google Tag Manager to count visits. Google can receive your IP address and device details. Google's tags are told not to use cookies unless you press Got it. Your choice is saved in your browser, and you can change it with Cookie settings at the bottom of any page.</p>
<h2>If you contact us</h2><p>We use your message and contact details only to reply and deal with your request.</p>
<h2>Your rights</h2><p>Under the Protection of Personal Information Act (POPIA) you may ask what information we hold about you, and ask us to correct or delete it. Use our <a href="/contact/">contact page</a>. You may also complain to the <a href="https://inforegulator.org.za/complaints/">Information Regulator</a>.</p>""")
    add("terms", "Terms of service", "The rules for using Funi Spani.", """
<p>Last updated: 26 December 2026. By using this website you accept these terms.</p>
<h2>Our service</h2><p>Funi Spani lists job adverts and offers free tools. We are not the employer and we do not choose who is hired. We do not promise that you will get an interview or a job.</p>
<h2>Job information</h2><p>We take adverts from other sources. They may contain mistakes, change or close early. Check the original advert. Never pay anyone for a job.</p>
<h2>Free tools</h2><p>The tools are provided as they are. Keep your original files and check the results before you use them. Only edit files and logos that you have the right to use.</p>
<h2>Adverts</h2><p>Advertisers are responsible for their own offers. An advert on this site is not our recommendation.</p>
<h2>Fair use</h2><p>Do not misuse, attack or copy the site in bulk, or use it to mislead others.</p>
<h2>Liability</h2><p>As far as the law allows, we are not liable for loss caused by using this site. Nothing here removes rights that the law gives you.</p>
<h2>Changes and law</h2><p>We may update these terms. South African law applies. Questions: <a href="/contact/">contact us</a>.</p>""")

CATEGORIES = [("Creative & advertising", r"design|creative|account (manager|director)|paid media"), ("Health & nursing", r"nurs|clinical|health|medical"), ("Education", r"lecturer|teacher|educat|tutor"),
    ("Human resources", r"human resource|\bhr|\bhrm"), ("Finance & supply chain", r"financ|account|supply chain|procurement|provisioning|asset"),
    ("Marketing & events", r"marketing|communication|events|customer"), ("IT", r"\bit\b|software|developer|data|systems")]

def category(title):
    return next((name for name, words in CATEGORIES if re.search(words, title, re.I)), "Management & other")

def choices(values, first):
    return f'<option value="">{first}</option>' + "".join(f'<option value="{e(v)}">{e(v)} ({values.count(v)})</option>' for v in sorted(set(values)))

# The photo editor's AI engine is served from our own site, so blocked outside servers cannot stop it.
AI_URL = "https://registry.npmjs.org/@huggingface/transformers/-/transformers-3.8.1.tgz"
AI_HASH = "tsTk4zVjImqdqjS8/AOZg2yNLd1z9S5v+7oUPpXaasDRwEDhB+xnglK1k5cad26lL5/ZIaeREgWWy0bs9y9pPA=="

def ai_files():
    try:
        data = urllib.request.urlopen(AI_URL, timeout=120).read()
        if base64.b64encode(hashlib.sha512(data).digest()).decode() != AI_HASH: raise ValueError("wrong checksum")
        (OUT / "ai").mkdir(exist_ok=True)
        with tarfile.open(fileobj=io.BytesIO(data)) as t:
            for name in ("transformers.min.js", "ort-wasm-simd-threaded.jsep.mjs", "ort-wasm-simd-threaded.jsep.wasm"):
                (OUT / "ai" / name).write_bytes(t.extractfile("package/dist/" + name).read())
        print("AI files added")
    except (OSError, ValueError, KeyError, tarfile.TarError) as err:
        print(f"AI files not added, the editor will use outside servers: {err}")

def main():
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(ROOT / "static", OUT)
    ai_files()
    jobs = load()
    items = ""
    for j in jobs:
        job_page(j)
        tag = '<em>SAMPLE</em> ' if j["sample"] else ""
        items += f'<li data-p="{e(j["province"])}" data-t="{e(j["location"])}" data-g="{e(category(j["title"]))}" data-d="{j["posted"]}" data-c="{j["closes"]}" data-s="{e(" ".join(j["description"].lower().split()))}">{tag}<a href="/jobs/{j["slug"]}/">{e(j["title"])}</a><br>{e(j["company"])} · {e(j["location"])} · {closing(j).replace("Closes", "closes")}</li>'
    provinces = choices([j["province"] for j in jobs], "All provinces")
    towns = choices([j["location"] for j in jobs], "All towns")
    cats = choices([category(j["title"]) for j in jobs], "All categories")
    page("index.html", "No Login, No Fees | Find a Job & Apply Yourself", f"""<div id="stick"><div id="banner" data-slides><div class="hero on"><h1>Find a job. Apply yourself.</h1>
<p>No login, no fees.</p></div>
<a class="bn" href="https://www.beyondstars.co.za" target="_blank" rel="sponsored noopener"><img src="/bn-wedding.jpg" alt="Beyond Stars wedding photography"></a><a class="bn" href="https://wa.me/27834646989" target="_blank" rel="sponsored noopener"><img src="/bn-xdeasy.jpg" alt="XD Easy on WhatsApp"></a><a class="bn" href="https://wa.me/27672840981" target="_blank" rel="sponsored noopener"><img src="/bn-puppet.jpg" alt="Munchie-Munchie puppet show on WhatsApp"></a><a class="bn" href="https://www.coverking.co.za" target="_blank" rel="sponsored noopener"><img src="/bn-coverking.jpg" alt="Cover King custom seat covers"></a></div>
<input id="q" type="search" placeholder="Job title, skill, company or town" aria-label="Search jobs">
<details id="refine"><summary>Refine your search</summary><div class="filters">
<select id="p" aria-label="Province">{provinces}</select><select id="t" aria-label="Town">{towns}</select>
<select id="g" aria-label="Category">{cats}</select>
<select id="d" aria-label="Date posted"><option value="">Posted any time</option><option value="1">Last 24 hours</option><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days</option></select>
<select id="o" aria-label="Sort by"><option value="">Closing soonest</option><option value="new">Newest first</option></select>
<button type="button" id="clear" class="btn">Clear filters</button></div></details></div>
<p id="count" role="status"></p>
<ul id="list">{items}</ul><p id="none" hidden>No jobs match. Try another word or clear the filters.</p><script src="/search.js"></script>""",
        "New job posts daily across South Africa. Apply yourself, free. Plus a free photo editor and PDF & Word converters to get your documents ready.",
        '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "WebSite", "name": "Funi Spani", "url": SITE + "/"}) + '</script>')
    page("safety/index.html", "Stay safe | Funi Spani", """<div class="center"><p><a href="/">&larr; Back home</a></p><h1>Stay safe</h1>
<img src="/safety.jpg" width="720" height="480" alt="Cartoon of a masked thief with a laptop holding a bank card" style="display:block;width:100%;max-width:420px;height:auto;margin:0 auto 16px;border-radius:14px"><ul>
<li>Never pay to apply, to be interviewed or to get a job.</li>
<li>Check the advert on the employer's own website.</li>
<li>Do not send bank details or your PIN with a CV.</li></ul>
<h2>Your privacy</h2><p>The free tools run on your phone or computer. We do not receive or store your files. Applications go from your email straight to the employer.</p></div>""")
    tool_pages()
    info_pages()
    urls = ["/about/", "/contact/", "/privacy/", "/terms/", "/", "/safety/", "/tools/", "/tools/photo-editor/"] + [f"/tools/{t[0]}/" for t in TOOLS] + [f'/jobs/{j["slug"]}/' for j in jobs if not j["sample"]]
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{SITE}{u}</loc></url>" for u in urls) + "</urlset>")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    page("404.html", "Not found | Funi Spani", '<h1>That job may have closed</h1><p><a href="/">See open jobs</a></p>')
    print(f"Built {len(jobs)} open jobs")

main()
