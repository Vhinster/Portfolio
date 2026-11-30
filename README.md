# Bernard Vince D. Uri · Portfolio

A static React and TypeScript portfolio for a BS Information Technology student specializing in Business Analytics. The live editor presents a short version of the profile. Visitors can also browse projects, filter skills, explore training records, download a public résumé summary, or use the optional terminal.

## Local development

Use Node.js 22.12 or later and npm. Run these commands in the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production version, run the following.

```sh
npm run lint
npm run build
npm run preview
```

The build runs strict TypeScript checks and writes the standalone website assets into `dist/`. Serve that folder over HTTP. All fonts resolve locally, all artwork ships with the site, and the contact link opens the visitor's email application.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/profile.ts` | Public biography, contact details, projects, skills, education, training, and public résumé content |
| `src/main.tsx` | Page sections, navigation, project details, and résumé export |
| `src/Editor.tsx` | Animated profile, replay control, and terminal entry point |
| `src/Explorer.tsx` | Accessible dialogs, keyboard palette, and command interpreter |
| `src/ProjectArt.tsx`, `src/project-art.css` | CampusAlert concept illustration |
| `src/style.css` | Layout, responsive breakpoints, motion, and theme |
| `public/mark.svg`, `index.html` | Favicon, search metadata, and document entry point |
| `.github/workflows/pages.yml` | Build and GitHub Pages deployment |

## Editing content

Edit the records in `src/profile.ts`. Project summaries, detail dialogs, terminal responses, and the downloadable text résumé read from the same records. The education and training sections retain their array order, so put the most recent entry first. A credential can include an optional fifth value for its issuer's verification URL. Keep participation, attendance, coursework, and certification labels consistent with the issuing document.

If the owner's name or repository changes, update the page title, description, sharing information and canonical URL in `index.html`. The original résumé, certificate scans, personal phone number, full home address, family details, signatures and reference records are excluded from the public site.

## GitHub Pages

The intended repository is `Vhinster/Portfolio`. Its deployment branch is `main`. The relative Vite base supports the repository subpath, and section links use fragments so that refreshing a section works on a static host.

1. In the repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions**.
2. From the project root, commit and push the portfolio source.

   ```sh
   git add .github .gitignore .eslintrc.cjs README.md index.html package.json package-lock.json postcss.config.cjs public src tailwind.config.cjs tsconfig.json vite.config.ts
   git commit -m "Build interactive developer portfolio"
   git push origin main
   ```

3. Open **Actions → Deploy portfolio**. After the deployment succeeds, follow the URL on the **github-pages** environment. Check the overview, open a project detail, and refresh a section URL on the live host.

Subsequent pushes to `main` run the same checks and deploy automatically. The workflow also supports a manual run from the Actions tab.

## Interaction and accessibility

Use **Ctrl+K** or **Cmd+K** to search sections, projects, links and actions. Arrow keys select results, Enter runs the selected action, and Escape closes a dialog. The terminal lists supported commands with `help`, recalls previous entries with the arrow keys and completes unique prefixes with Tab. It only dispatches predefined local actions.

Visitors can skip the first-session introduction. System reduced-motion preferences disable typing and transitions. The palette also offers a motion control. Core qualifications and contact details are visible independently of the typing sequence. Animations use CSS and browser APIs.
