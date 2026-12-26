# Two Hearts, One Celebration — Standalone Double Wedding Invitation

A standalone static website with no build step, no server, and no API key required.

## Folder Structure

```
/wedding-invitation
  index.html
  style.css
  script.js
  config.js
  /assets
    hero-arch.jpg
    nasheed.mp3    <-- place your MP3 audio file here
  README.md
```

> **Audio note:** Because no `nasheed.mp3` file was present in the original project workspace, place your wedding nasheed MP3 file at `assets/nasheed.mp3` so the music starts softly at 40% volume when guests tap **Open Invitation**.

---

## 1. Open It Directly (Double-Click)

1. Make sure all files remain inside the same `wedding-invitation` folder (keep `assets/hero-arch.jpg` and your `assets/nasheed.mp3` inside the `assets/` subfolder).
2. Double-click **`index.html`** to open it in Chrome, Edge, Safari, or Firefox.
3. Tap **Open Invitation** on the welcome screen to enter the invitation and gently start the background nasheed.

---

## 2. Edit Names or Details in `config.js`

1. Right-click **`config.js`** and open it in any text editor (Notepad, TextEdit, or VS Code).
2. Update any value inside `window.WEDDING_CONFIG` — grooms' names, `"Daughter of ..."` lines, fathers' names, `groomFatherLate` / `brideFatherLate` (`true` or `false`), date, time, venue, address, Google Maps link, coordinates, family contacts, or `paletteId` — keeping the quotes and commas intact.
3. Save `config.js` and refresh `index.html` in your browser. *(Tip: You can also click **Edit details** right on the page, preview changes live, and click **Download config.js** to replace your file.)*

---

## 3. Host It Free Online

### Netlify Drop
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and sign in to a free Netlify account.
2. Drag and drop the entire **`wedding-invitation`** folder onto the page.
3. Copy the live link Netlify gives you and share it with your family and guests.

### GitHub Pages
1. Create a new public repository on [github.com](https://github.com) and upload all files and the `assets` folder (with `index.html` at the repository root).
2. Open **Settings → Pages**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
3. Wait a minute for GitHub to publish the site, then copy your `https://<username>.github.io/<repo>/` link.

### Vercel
1. Go to [vercel.com](https://vercel.com), sign in, and click **Add New → Project**.
2. Import your GitHub repository containing the `wedding-invitation` files (or deploy the folder with the Vercel CLI).
3. Leave the Framework Preset as **Other** (no build command or output directory needed) and click **Deploy**.
