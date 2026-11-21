# Writing blog posts

The published blog is `../blog.html`. Posts are authored in `posts/` as Markdown;
the build generates an HTML file alongside each post and updates the blog index.
Generated HTML is committed so hosting needs no Node.js runtime or custom build.

1. Create `posts/YYYY-MM-DD-your-post-title.md`. The filename determines the date
   and URL, so keep it stable after publishing.
2. Start with `# Your post title`. The first paragraph becomes the index summary
   and page description. Use `##` for subsequent headings.
3. Use fenced code blocks with a language, such as `haskell`. Haskell and Prism's
   default languages are highlighted at build time; other languages stay readable
   as plain code. Links, images, lists, emphasis, and blockquotes work as Markdown.
4. From the repository root, run `npm --prefix blog ci` once, then
   `npm --prefix blog run build` whenever posts or templates change.
5. Preview with `python3 -m http.server 8000` from the repository root and visit
   `http://localhost:8000/blog.html`. Commit the Markdown and generated HTML together.

Images can use site paths such as `../../img/me.jpg`. Posts live two directories
below the repository root. Relative links are resolved from the published post.

Edit `layout.html` for shared markup, `../blog.css` for blog layout and appearance,
and `../style.css` for shared typography and syntax colors. Do not edit generated HTML.
When deleting or renaming a post, remove its old generated `.html` file too.

The older `index.js`, `blog.md`, `template.html`, and `blog.html` in this directory
are an earlier experiment; the new build does not read or overwrite them.
