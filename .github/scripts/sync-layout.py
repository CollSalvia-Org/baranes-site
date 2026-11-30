#!/usr/bin/env python3
"""Synchronize the static site header and footer. Use --check to detect drift."""

import argparse
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
NAVIGATION = {
    "": "Inicio",
    "repoops/": "RepoOps",
    "atlas/": "Atlas BARANES",
    "articulos/": "Artículos",
    "open-source/": "Open source",
}
PAGES = {
    "index.html": "",
    "repoops/index.html": "repoops/",
    "repoops/mapa/index.html": "repoops/",
    "repoops/mapa/general/index.html": "repoops/",
    "atlas/index.html": "atlas/",
    "articulos/index.html": "articulos/",
    "atlas/done-vs-true/index.html": "articulos/",
    "atlas/effect-truth/index.html": "articulos/",
    "atlas/evidence-and-truth/index.html": "articulos/",
    "open-source/index.html": "open-source/",
    "404.html": None,
}


def header(path, section):
    root = "/" if section is None else "../" * len(path.parent.parts) or "./"
    links = []
    for destination, label in NAVIGATION.items():
        current = ""
        if destination == section:
            is_section_home = path.as_posix() == f"{destination}index.html"
            state = "page" if is_section_home else "location"
            current = f' aria-current="{state}"'
        links.append(f'      <a href="{root}{destination}"{current}>{label}</a>')
    navigation = "\n".join(links)
    return f"""<a class="site-skip" href="#main">Saltar al contenido</a>
<header class="site-header">
  <div class="site-frame site-header__inner">
    <a class="site-brand" href="{root}" aria-label="BARANES, inicio">
      <img src="{root}assets/baranes-symbol-teal.svg" width="38" height="38" alt="">
      <span>BARANES</span>
    </a>
    <nav class="site-nav" aria-label="Principal">
{navigation}
    </nav>
  </div>
</header>"""


FOOTER = """<footer class="site-footer">
  <div class="site-frame">
    <p>BARANES · Inteligencia, ejecución y autoridad con límites explícitos.</p>
  </div>
</footer>"""


def replace_section(html, section, fragment):
    start = f"<!-- site:{section} -->"
    end = f"<!-- /site:{section} -->"
    updated, count = re.subn(
        re.escape(start) + r".*?" + re.escape(end),
        f"{start}\n{fragment}\n{end}",
        html,
        flags=re.DOTALL,
    )
    if count != 1:
        raise ValueError(f"Expected one site:{section} section, found {count}")
    return updated


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    drift = []
    for filename, section in PAGES.items():
        page = ROOT / filename
        original = page.read_text(encoding="utf-8")
        updated = replace_section(original, "header", header(Path(filename), section))
        updated = replace_section(updated, "footer", FOOTER)
        if updated != original:
            if args.check:
                drift.append(filename)
            else:
                page.write_text(updated, encoding="utf-8")
    if drift:
        print("Run python3 .github/scripts/sync-layout.py to update:")
        print("\n".join(drift))
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
