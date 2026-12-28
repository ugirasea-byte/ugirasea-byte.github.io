# Aphrodice Ugirase — academic portfolio

A responsive, static personal website built with plain HTML, CSS and JavaScript. There are no paid services, external fonts, dependencies, analytics or backend requirements.

## Preview locally
Unzip the package, then double-click `index.html` in the extracted folder. Keep all files and folders together. Alternatively run `python -m http.server 8000` in this folder and open `http://localhost:8000/`.

## Before publishing
- Obtain Aphrodice's approval of the content and public publication.
- Confirm the bachelor’s completion date. The provided CV shows “20218”; 2018 is a provisional correction supported by its award section. Update the date and remove the explanatory note in the website and PDF once verified.
- Confirm that the Liquidnet Family High School employment is current and verify any overlapping 2018 internship and teaching dates.
- Verify the master’s completion and all qualifications against records.
- Review the public CV PDF. The original resume, phone number, email and all referee details are deliberately omitted from this package.
- Do not add publications without a verified title, author list, date and link/citation.
- Add contact details and profile photo only with the owner's explicit approval.

## Publish on GitHub Pages — 0 RWF
1. Create a free GitHub account at https://github.com/signup, preferably owned by Aphrodice. Choose an available username. You do not need a paid GitHub subscription or a paid domain.
2. Sign in, click **+** → **New repository**. Name it exactly `USERNAME.github.io` (replace USERNAME with the actual username, lowercase). Choose **Public** and click **Create repository**.
3. Unzip this package. Open the extracted website folder. Upload its contents (not the enclosing folder or the ZIP): `index.html`, `css`, `js`, `images`, `documents`, `README.md` and `.nojekyll`. To use the browser, open the repo and choose **Add file → Upload files** (or the upload link in the empty repo), then drag files and folders onto the upload area. If the hidden `.nojekyll` file is not uploaded, create it via **Add file → Create new file**, using the name `.nojekyll` and leaving the content empty. Commit changes to **main**. Keep the folder paths intact.
4. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select branch **main** and folder **/ (root)**, then click **Save**.
5. Wait for GitHub to deploy. Check the **Settings → Pages** and **Actions** tabs for deployment success. When ready, visit `https://USERNAME.github.io/`.
6. Test on a desktop and phone: navigation, theme switch, CV download and links. Enable **Enforce HTTPS** in Pages settings when available.
7. To update, edit files in GitHub or upload revised files with matching names. Commit changes and wait for redeployment.

Official GitHub instructions: https://docs.github.com/en/pages/quickstart
Publishing-source documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Make changes

| File | Purpose |
|---|---|
| index.html | All website sections, editable content, headings and page metadata |
| css/style.css | Responsive layout, colour palette, light and dark themes |
| js/script.js | Theme preference, mobile menu, section navigation and approved contact/photo configuration |
| images/profile-placeholder.svg | Placeholder (initials, not a real portrait) |
| documents/Aphrodice_Ugirase_Public_CV.pdf | Downloadable public-safe CV |
| .nojekyll | Prevents Jekyll processing of this static website |

### Add a photograph and contact links
Save an approved photograph as `images/profile.jpg`. In the `profile` object at the top of `js/script.js`, set `photo: "images/profile.jpg"`. Fill in the approved professional email and HTTPS profile links (LinkedIn, Google Scholar, ORCID). Leave unavailable entries empty. The page hides inactive links and reveals the approved details. Never add private or referee contact details.

### Update CV and publications
Replace the public PDF at the same path with a newly approved public version. Update education and work dates in `index.html`. Add verified publications to the Research section using the existing article markup; do not invent citations.

## Cost and limitations
GitHub Pages supports a public repository on GitHub Free with its provided github.io address. The package uses no paid dependencies. No domain purchase, subscription or separate SSL certificate is required. Hosting remains subject to GitHub’s free-plan terms and limits. Any repository contents and history are publicly visible, so upload only approved public material. There is no database or live contact form. Email links require an approved email and the visitor’s mail client.
