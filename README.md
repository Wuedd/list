# Wuerdinger's List

A recipe box, a world kitchen with 100 classics, a dinner plan, a shared grocery list, a calendar and a few games for two. These files are only the app.
The family's own recipes, photos and lists are not here. They stay in their own Google Sheet.

The photos of the 100 classics come straight from Wikimedia Commons to the phone. Who took them, and under which license, stands below each photo.

## Putting it online (once, about ten minutes, on a computer)

1. Go to github.com and create a free account, or sign in. Use a private email address.
2. Click **+** at the top right, then **New repository**. Name it `list`, leave it on **Public**, click **Create repository**.
3. Click **uploading an existing file**. Open this folder, select everything in it, including the folder `valley`, and drag it in. Then click **Commit changes**.
4. Click **Settings**, then **Pages** on the left. Under **Branch** choose **main**, then click **Save**.
5. Wait a minute or two. Your app is now at `https://YOUR-NAME.github.io/list/`.

## Connecting it

1. Open the newest `Wuerdingers List.html` on your computer and click the cloud at the top.
2. Under **Make it a real app**, enter the address from step 5.
3. Scan the new code with both phones. The app shows how to put it on the home screen.

## A new version later

Open your `list` page on GitHub, click **Add file**, then **Upload files**, drag in everything from the new folder, including `valley`, and click **Commit changes**.
The phones notice by themselves and offer to restart.

## What the files are

| File | What it does |
| --- | --- |
| `index.html` | The whole app, with the recipes of the world kitchen in three languages |
| `sw.js` | Keeps a copy on the phone, so it opens without internet, also of the food photos you have seen, and shows the notifications |
| `valley/` | The pictures and sounds for the village game. Each phone loads only the ones it needs, and keeps them. `credits.txt` says who made the recordings |
| `app.webmanifest` | Tells the phone the name, the icon and the colors |
| `icon-w-….png` | The icon in the sizes that phones ask for. For a new picture, use new file names here, in `app.webmanifest`, `sw.js` and `index.html`, because phones only look at an icon again when its name changes |
| `icon-….png`, `apple-touch-icon.png` | The same icon under its earlier names, for phones that still have an older version open |
