# PRPD Sales — marketing site

The public website for **prpdsales.com**. Plain HTML and CSS, no build step: what's in this folder
is exactly what gets published. The app itself will run separately at **app.prpdsales.com**.

```
index.html          the page
styles.css          all styles (brand colors match the app)
assets/favicon.svg  browser-tab icon
CNAME               tells GitHub Pages which domain to serve (prpdsales.com)
.nojekyll           tells GitHub Pages to publish the files as they are
```

## Preview locally

```
python3 -m http.server 4100
```
Then open http://localhost:4100.

## Publish with GitHub Pages

1. Create a new **public** repository on GitHub (for example `prpdsales-site`). GitHub Pages on a
   private repository needs a paid plan.
2. Push this folder to it:
   ```
   git remote add origin https://github.com/<you>/prpdsales-site.git
   git push -u origin main
   ```
3. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   branch `main`, folder `/ (root)`. The custom domain field fills in from the `CNAME` file.
4. Verify the domain for your GitHub account (**Settings → Pages → Add a domain**): GitHub gives you
   a TXT record to add at GoDaddy. This stops anyone else's Pages site from claiming it.
5. In **GoDaddy → My Products → prpdsales.com → DNS**, add:

   | Type  | Name | Value                     |
   |-------|------|---------------------------|
   | A     | @    | 185.199.108.153           |
   | A     | @    | 185.199.109.153           |
   | A     | @    | 185.199.110.153           |
   | A     | @    | 185.199.111.153           |
   | CNAME | www  | `<you>.github.io`         |

   Remove any GoDaddy "parked" A record or forwarding on `@` first. Don't touch MX or other TXT
   records (email). Leave `app` free for the app.
6. When GitHub shows the certificate is ready (up to an hour), tick **Enforce HTTPS**.

Every push to `main` republishes the site within a minute or two.

## Before launch

- Create the mailboxes `sales@prpdsales.com` ("Book a demo" buttons and the Contact page) and
  `support@prpdsales.com` (Contact page), or change the demo links to a scheduling page.
- Every statistic has a source in the footer list; keep it that way when adding one.
- Add Terms and Privacy pages here before the app moves to app.prpdsales.com (Google and Microsoft
  sign-in screens link to them).

## Microsoft publisher domain

`.well-known/microsoft-identity-association.json` proves to Microsoft that prpdsales.com belongs to the
PRPD Sales sign-in app (Entra app `5275c9d5-…`, registered in the prpdsales.com tenant). Keep it; `.nojekyll` makes GitHub Pages serve the
dot-folder. If the app is ever re-registered, put its new application ID here.

## Demo request form

Every "Book a demo" button (marked `data-demo`) opens a form (`assets/demo.js`) that's sent through
[Formspree](https://formspree.io), which emails each request to the address set in the Formspree
dashboard. That address never appears in the page.

To turn it on, create the form in Formspree, then put its ID (the part after `/f/` in the form's
endpoint) in `FORMSPREE_ID` at the top of `assets/demo.js` and push. While `FORMSPREE_ID` is empty,
the buttons keep their plain links (scroll to the demo section, or email sales@).
