# Funi Spani

## Go live (free hosting)
1. Unzip, then upload everything inside the folder to a new GitHub repository.
2. In Cloudflare, create a Pages project and connect that repository.
3. On Cloudflare set build command `python3 build.py` and output directory `dist`. On Vercel, `vercel.json` sets this for you.
4. Under Custom domains, add funispani.co.za (you must own it; registration costs money).

## Add a job
Edit `jobs.csv` on GitHub and save. Cloudflare rebuilds the site.
- Dates are YYYY-MM-DD.
- `source` must be the https link to the real advert.
- Leave `sample` empty for real jobs. Delete the sample rows before launch.
- Only use email addresses printed in the advert.

Closed jobs are hidden from the list. Rebuild at least weekly (Cloudflare: retry the latest deployment, or edit the CSV) to remove their pages.
