# Deployment

## Local

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd run preview
```

## GitHub Pages

1. Create a repository such as `SchemaCraft` and push this project.
2. In **Settings → Pages**, select **GitHub Actions** as the source.
3. Push to `main` or run **Deploy GitHub Pages** manually.
4. The workflow verifies, builds with `VITE_BASE_PATH=/<repository>/`, uploads `dist`, and deploys using GitHub's built-in token.
5. Open `https://USERNAME.github.io/SchemaCraft/`.

Hash routing keeps refreshes and direct in-app navigation compatible with repository Pages. For a root domain, build with `VITE_BASE_PATH=/`. No deployment was performed from this local environment, so a live URL is not claimed.
