# Funi Spani security

## Upload
1. Upload `vercel.json`, `tools/site_watch.py` and `.github/workflows/site-watch.yml` to GitHub, keeping the folders.
2. Upload them to a new branch first. Open its Vercel preview link and test: home, job search, contact form, CV maker, file tools, photo editor, MarketFly sign-in and posting. (Google sign-in and reCAPTCHA may refuse a preview address; test those again on the real site.)
3. Merge the branch into main.
4. GitHub > Actions > Website tamper check > Run workflow. It should pass.

## Switch on
Two-step verification for GitHub, Vercel, your domain company, info@funispani.co.za and every Google account that owns your scripts.
In GitHub notification settings, turn on email for failed workflows.

## If the check fails
A failure just after you change the site can be timing: wait for Vercel to finish and run it again.
If it still fails and you did not change anything:
1. In Vercel, roll back to the last good deployment.
2. Change your GitHub, Vercel and email passwords, and sign out other sessions.
3. Check GitHub's commit history and members for anything you do not recognise.
4. Check your Google Apps Script deployments and reCAPTCHA keys.

## Adding a new outside service
A script from a new address is blocked until you add the address to `script-src` in `vercel.json`.
