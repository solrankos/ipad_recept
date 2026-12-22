# Shortcut: "Skicka recept"

Build this on your newer iPhone or iPad. Action names are from the English version of iOS and can differ slightly between versions.

## 1. Create the GitHub token

1. Go to https://github.com/settings/personal-access-tokens/new
2. Name: `ipad_recept`. Pick an expiration date. Sending stops working when the token expires, and you then need a new one.
3. Repository access: **Only select repositories** → `ipad_recept`
4. Permissions → Repositories → **Contents: Read and write**
5. Generate and copy the token.

Never put the token in this repo or share the shortcut with the token in it.

## 2. Create the shortcut

In the Shortcuts app, tap **+** and name it `Skicka recept`. Tap the info button (ⓘ) and turn on **Show in Share Sheet**. Set the accepted types to **Text** and **PDFs** only.

Add these actions in order. Words in `[brackets]` are variable bubbles: pick them from the bar above the keyboard, or with **Select Variable**. Never type the brackets.

| # | Action | Settings |
|---|---|---|
| 1 | **Text** | Paste the token. Then **Set Variable** `Token` |
| 2 | **Text** | Only `[Current Date]`. Tap the bubble and set Date Format to Custom: `yyyyMMdd-HHmmss`. Then **Set Variable** `ID` to this Text, not the one with the token |
| 3 | **Ask for Input** | Text, prompt `Namn?`, default answer: `[Shortcut Input]` → Name. Then **Set Variable** `Namn` |
| 4 | **Get Contents of URL** | `https://raw.githubusercontent.com/solrankos/ipad_recept/main/taggar.txt` |
| 5 | **Split Text** | `[Contents of URL]` by New Lines |
| 6 | **Choose from List** | `[Split Text]`, turn on Select Multiple |
| 7 | **Combine Text** | `[Chosen Item]`, Custom separator: `, ` (comma and space). Then **Set Variable** `Taggar` |
| 8 | **Get Details of Files** | File Extension of `[Shortcut Input]` |
| 9 | **If** | `[File Extension]` is `pdf` |

Inside **If** (PDF):

| # | Action | Settings |
|---|---|---|
| 10 | **Base64 Encode** | `[Shortcut Input]`, Line Breaks: None |
| 11 | **Get Contents of URL** | See "Upload" below. The address ends in `.pdf`, and `content` is the result of step 10 |
| 12 | **Get Dictionary Value** | Value for `content` in `[Contents of URL]` from step 11 |
| 13 | **If** `[Dictionary Value]` does not have any value | **Show Alert** `[Contents of URL]` from step 11, then **Stop This Shortcut**. End If |
| 14 | **Text** | The two lines under "Recipe file" below. Then **Set Variable** `Fil` to this Text |

Inside **Otherwise** (text):

| # | Action | Settings |
|---|---|---|
| 15 | **Text** | The two lines under "Recipe file", an empty line, then `[Shortcut Input]`. Then **Set Variable** `Fil` to this Text |

After **End If**:

| # | Action | Settings |
|---|---|---|
| 16 | **Base64 Encode** | `[Fil]`, Line Breaks: None |
| 17 | **Get Contents of URL** | See "Upload" below. The address ends in `.txt`, and `content` is the result of step 16 |
| 18 | **Get Dictionary Value** | Value for `content` in `[Contents of URL]` from step 17 |
| 19 | **If** `[Dictionary Value]` has any value | **Show Notification** `Receptet är skickat`. Otherwise: **Show Alert** `[Contents of URL]` from step 17. End If |

### Recipe file

```
Namn: [Namn]
Taggar: [Taggar]
```

### Upload

- URL: `https://api.github.com/repos/solrankos/ipad_recept/contents/recept/[ID].pdf` (or `.txt`). Nothing goes after `.pdf` or `.txt`
- Method: **PUT**
- Headers:
  - `Authorization`: `Bearer [Token]`
  - `Accept`: `application/vnd.github+json`
- Request Body: **JSON**, with two Text fields:
  - `message`: `Nytt recept`
  - `content`: the `[Base64 Encoded]` result from the step just above the upload. There are two with the same name

## 3. Send a recipe

- **Text:** select it → Share → Skicka recept
- **PDF:** open it → Share → Skicka recept
- **Web page:** in Safari, Share → Options → PDF, then Skicka recept

The first time, iOS asks for permission to contact GitHub. Allow it.

The recipe normally shows up within a minute or two. If it doesn't, reload the list on the kitchen iPad. The iPad can show a saved copy for up to 10 minutes.

## Install the web app

Open https://solrankos.github.io/ipad_recept/ in Safari, then Share → **Add to Home Screen**. If you already have an icon from before, delete it first.

Tap **Uppdatera** to fetch new recipes while the app is open.

## Delete from the web app

Do this once on each device you want to delete from:

1. Create a separate token for the device, with the same settings as in part 1. You can then revoke one device without affecting the others.
2. Open the app from the home screen, tap **Aktivera borttagning** at the bottom, paste the token and tap **Spara**. The app and Safari don't share saved tokens, so do this in the app.

The list now has a **Ta bort recept** button at the bottom. Anyone who uses the app on that device can delete recipes. To turn it off, open the same page and tap **Glöm nyckeln**, or revoke the token on GitHub.

Safari on newer iOS versions can clear the saved token if you haven't opened the page for a while. Then paste it again.

## Change or delete on GitHub

In the [recept](https://github.com/solrankos/ipad_recept/tree/main/recept) folder on GitHub:

- **Name, tags or text:** edit the recipe's `.txt` file.
- **Delete:** remove the `.txt` file, and the `.pdf` with the same name if there is one.
- **Tag list:** edit [taggar.txt](https://github.com/solrankos/ipad_recept/blob/main/taggar.txt), one tag per line. The iPad only shows tags that are in use.

The repo is public, and deleted files remain in its history.

## If it fails

- `Bad credentials`: the token is wrong or has expired.
- `Resource not accessible by personal access token`: the token lacks Contents: Read and write, or is set to Public repositories instead of `ipad_recept`.
- `Not Found`: the address is wrong, or the token doesn't cover this repo.
- The recipe has a number instead of a name, or its text is missing: check `Fil` in steps 14–17.
