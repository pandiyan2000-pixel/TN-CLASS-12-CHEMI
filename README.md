# JAYAM Class XII Chemistry Question Paper Generator

Hugo static site configured for Vercel. English-only, Tamil Nadu Class XII Chemistry board-style practice papers. Default blueprint: **15×1 + 6×2 + 6×3 + 5×5 = 70 marks**.

## Textbook source integration
The build script fetches the upstream English textbook repository from `https://github.com/tnebooks/12th-chemistry` (branch `develop`) into `upstream/12th-chemistry`. Hugo then reads the English Markdown chapters directly from `upstream/12th-chemistry/content.en`. This avoids requiring you to configure a Git submodule manually.

## Run locally
1. Install Git and Hugo (extended version recommended).
2. Run `bash scripts/build.sh` to fetch the textbook and build the site.
3. For live development after the first fetch, run `hugo server`.

## Deploy to Vercel
1. Upload/push this project to a GitHub repository you own.
2. In Vercel choose **Add New → Project** and import that repository.
3. Framework preset: Hugo. The included `vercel.json` runs `bash scripts/build.sh` and publishes `public`.
4. Add `OPENAI_API_KEY` in Vercel Project Settings → Environment Variables to enable live AI question generation. Optionally set `OPENAI_MODEL` (default: `gpt-4o-mini`).
5. Deploy. The build script downloads the public textbook source automatically.

## Question generation
- **Textbook bank:** curated starter questions in `static/js/questions.js`.
- **Live AI questions:** Vercel serverless endpoint `api/generate.js`; requires `OPENAI_API_KEY`. The key stays server-side and is not exposed in browser JavaScript.
- **Fallback:** if the AI key is absent or the AI endpoint is unavailable, the app uses clearly labelled template-assisted practice prompts.
- In “both” mode, the generator aims to balance textbook-bank and generated questions.

## Assessment quality and operating costs
The bundled curated question bank is a starter set, not a complete repository or official board paper. A subject teacher must verify questions, options, answers, marks and board blueprint alignment before formal use. Live AI calls require an API account/key and may incur usage charges; set provider spending limits. The AI endpoint is public once deployed, so use provider-side budget/rate controls if the site is shared widely.

Check the upstream textbook repository's licence and attribution requirements before redistributing textbook content.
