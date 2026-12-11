# Swapnil Patil: profile site

Static site, no build step, no third-party code, strict Content Security Policy.
Ready for GitHub Pages (a GitLab Pages config, .gitlab-ci.yml, is also included and is ignored by GitHub).

## Publish on GitHub Pages from a public repo named "me"
Works on any GitHub plan, including Free. The repo and the site are both public.

Using the GitHub CLI (gh), run in a terminal:

    gh repo create me --public --clone
    git clone https://github.com/swapnilpatil8289/profile.git old-profile
    cd me
    # copy the unzipped site files (including hidden .github and .nojekyll) into this folder, then:
    cp -r ../old-profile/assets ./assets
    git add -A && git commit -m "Initial site" && git branch -M main && git push -u origin main
    gh api repos/swapnilpatil8289/me/pages -X POST -f build_type=workflow

Or in the browser: create repo "me" (Public), upload the files, then Settings > Pages > Source: "GitHub Actions".

The "Deploy site to GitHub Pages" run (Actions tab) publishes it. Your link will be:
https://swapnilpatil8289.github.io/me/

Only assets/images, assets/download, assets/audio and assets/logo are published. The old assets/css and assets/js are not used.

## Chatbot knowledge
- knowledge.js: site content. knowledge-wiki.js: your two GitHub wikis.
- Every deploy (and a weekly run) re-reads the wikis via tools/build_knowledge.py. Run it manually from Actions > Run workflow after editing a wiki.
- The wikis must be public, enabled, and contain at least one page.

## If you prefer plain "Deploy from a branch" (optional)
Delete .github/workflows/pages.yml, set Settings > Pages > Source to "Deploy from a branch" (main, / root), and refresh the wiki knowledge by running `python3 tools/build_knowledge.py` yourself and committing knowledge-wiki.js.

## Security notes
- The CSP in each page allows only your own scripts and styles, plus images from your own site (and your repo's raw assets as a fallback).
- Do not add inline <script>, style="..." or CDN links without updating the CSP deliberately.
- The contact area builds a mailto: link in the visitor's browser; nothing is sent to or stored on a server.
- Your phone number is not shown. Add it to index.html if you want it public.
