# Hashir Bin Anwer — Portfolio

Personal portfolio website built with Next.js (App Router), TypeScript and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Editing content

All text on the site (profile, skills, experience, projects, achievements) lives in
`src/data/content.ts`. Update that file and the site follows.

- Photos: `public/images/`
- Resume: `public/Hashir_Bin_Anwer_Resume.pdf`
- Blog posts: Markdown files in `content/blog/`

## Writing a blog post

1. Create a `.md` file in `content/blog/`. The file name becomes the address, so
   `my-post.md` appears at `/blog/my-post`.
2. Start it with this block, then write the post in Markdown below it:

   ```md
   ---
   title: "Post title"
   date: 2026-11-12
   summary: "One line shown on the card."
   tags: [AI, Web]
   ---
   ```

3. Push to GitHub. The site rebuilds and the post appears.

## Automatic checks

Every pull request runs `npm run lint` and `npm run build` on GitHub
(`.github/workflows/check.yml`). A red cross on the pull request means one of
them failed; open "Details" to see which.

## Google Search Console

1. In [Search Console](https://search.google.com/search-console), add a property
   of type **URL prefix** with the site's address.
2. Choose the **HTML tag** method and copy only the code inside `content="..."`.
3. In Vercel, add an environment variable `GOOGLE_SITE_VERIFICATION` with that
   code, then redeploy. Click **Verify** in Search Console.
4. Under **Sitemaps**, submit `sitemap.xml`.

## Deploying

Import the repository in [Vercel](https://vercel.com/new). No configuration is needed.

The live site is https://hashir-anwer.vercel.app. If the address changes, update
`PRODUCTION_URL` in `src/lib/site.ts` so the sitemap, feed and link previews follow.
