# Wuerdinger's List

A recipe box, week plan and shared grocery list for two. These files are only the app.
The recipes, photos and lists are not here. They stay in the family's own Google Sheet.

## Putting it online (once, about ten minutes, on a computer)

1. Go to github.com and create a free account, or sign in. Use a private email address.
2. Click **+** at the top right, then **New repository**. Name it `list`, leave it on **Public**, click **Create repository**.
3. Click **uploading an existing file**. Open this folder, select all the files in it and drag them in (the files, not the folder). Then click **Commit changes**.
4. Click **Settings**, then **Pages** on the left. Under **Branch** choose **main**, then click **Save**.
5. Wait a minute or two. Your app is now at `https://YOUR-NAME.github.io/list/`.

## Connecting it

1. Open the newest `Wuerdingers List.html` on your computer and click the cloud at the top.
2. Under **Make it a real app**, enter the address from step 5.
3. Scan the new code with both phones. The app shows how to put it on the home screen.

## A new version later

Open your `list` page on GitHub, click **Add file**, then **Upload files**, drag in the new files and click **Commit changes**.
The phones notice by themselves and offer to restart.

## What the files are

| File | What it does |
| --- | --- |
| `index.html` | The whole app |
| `sw.js` | Keeps a copy on the phone, so it opens without internet |
| `app.webmanifest` | Tells the phone the name, the icon and the colors |
| `icon-….png`, `apple-touch-icon.png` | The icon in the sizes that phones ask for |
