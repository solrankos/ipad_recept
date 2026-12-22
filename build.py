import shutil
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "recept"
SITE = ROOT / "_site"

PAGE = """<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{title}</title>
<link rel="stylesheet" href="{root}style.css">
</head>
<body>
{body}
</body>
</html>
"""

INDEX = """<h1>Recept</h1>
<input id="search" type="search" placeholder="Sök recept" aria-label="Sök recept" autocomplete="off">
<div id="tags">
{buttons}
</div>
<ul id="list">
{items}
</ul>
<p id="empty" style="display:none">Inga recept hittades.</p>
<button id="edit" class="button" type="button" style="display:none">Ta bort recept</button>
<script src="github.js"></script>
<script src="app.js"></script>"""

ACTIVATE = """<a class="back" href="index.html">‹ Alla recept</a>
<h1>Aktivera borttagning</h1>
<p>Klistra in din GitHub-nyckel för att kunna ta bort recept från den här enheten. Nyckeln sparas bara i den här webbläsaren.</p>
<form id="activate">
<label for="token">GitHub-nyckel</label>
<input id="token" type="password" autocomplete="off" autocapitalize="off" autocorrect="off">
<button class="button" type="submit">Spara</button>
<button id="forget" class="button" type="button" style="display:none">Glöm nyckeln</button>
</form>
<p id="status" role="status"></p>
<script src="github.js"></script>
<script src="aktivera.js"></script>"""

RECIPE = """<a class="back" href="../index.html">‹ Alla recept</a>
<h1>{title}</h1>
<p class="meta">{tags}</p>
<div class="text">{text}</div>"""


def read_recipe(stem):
    recipe = {"stem": stem, "title": stem, "tags": [], "text": ""}
    path = SOURCE / (stem + ".txt")
    if path.exists():
        lines = path.read_text(encoding="utf-8-sig", errors="replace").splitlines()
        while lines:
            key, separator, value = lines[0].partition(":")
            if not separator or key.strip().lower() not in ("namn", "taggar"):
                break
            if key.strip().lower() == "namn":
                recipe["title"] = value.strip() or stem
            else:
                recipe["tags"] = [t.strip() for t in value.split(",") if t.strip()]
            lines.pop(0)
        recipe["text"] = "\n".join(lines).strip()
    recipe["pdf"] = (SOURCE / (stem + ".pdf")).exists()
    return recipe


def list_item(recipe):
    tags = ", ".join(recipe["tags"])
    if recipe["pdf"]:
        tags = "PDF · " + tags if tags else "PDF"
    return '<li data-id="{}" data-tags="{}"><a href="recept/{}.{}"><strong>{}</strong><span>{}</span></a></li>'.format(
        escape(recipe["stem"]),
        escape(",".join(recipe["tags"])),
        escape(recipe["stem"]),
        "pdf" if recipe["pdf"] else "html",
        escape(recipe["title"]),
        escape(tags),
    )


def tag_button(tag, label, pressed):
    return '<button type="button" data-tag="{}" aria-pressed="{}">{}</button>'.format(
        escape(tag), pressed, escape(label)
    )


def main():
    stems = {p.stem for p in SOURCE.iterdir() if p.suffix in (".txt", ".pdf")}
    recipes = [read_recipe(stem) for stem in sorted(stems, reverse=True)]

    order = [t.strip() for t in (ROOT / "taggar.txt").read_text(encoding="utf-8-sig").splitlines() if t.strip()]
    used = {tag for recipe in recipes for tag in recipe["tags"]}
    tags = [t for t in order if t in used] + sorted(used - set(order))

    shutil.rmtree(SITE, ignore_errors=True)
    (SITE / "recept").mkdir(parents=True)
    for name in ("style.css", "app.js", "github.js", "aktivera.js"):
        shutil.copy(ROOT / name, SITE / name)

    buttons = [tag_button("", "Alla", "true")] + [tag_button(t, t, "false") for t in tags]
    body = INDEX.format(buttons="\n".join(buttons), items="\n".join(list_item(r) for r in recipes))
    (SITE / "index.html").write_text(PAGE.format(title="Recept", root="", body=body), encoding="utf-8")

    page = PAGE.format(title="Aktivera borttagning", root="", body=ACTIVATE)
    (SITE / "aktivera.html").write_text(page, encoding="utf-8")

    for recipe in recipes:
        target = SITE / "recept" / recipe["stem"]
        if recipe["pdf"]:
            shutil.copy(SOURCE / (recipe["stem"] + ".pdf"), str(target) + ".pdf")
            continue
        body = RECIPE.format(
            title=escape(recipe["title"]),
            tags=escape(", ".join(recipe["tags"])),
            text=escape(recipe["text"]),
        )
        page = PAGE.format(title=escape(recipe["title"]), root="../", body=body)
        Path(str(target) + ".html").write_text(page, encoding="utf-8")


main()
