#!/usr/bin/env python3
"""Synchronize the static site header and footer. Use --check to detect drift."""

import argparse
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
NAVIGATION = {
    "repoops/": "RepoOps",
    "atlas/": "Atlas",
    "blog/": "Blog",
    "open-source/": "Open source",
    "https://github.com/CollSalvia-Org": "GitHub",
}
PAGES = {
    "index.html": "",
    "repoops/index.html": "repoops/",
    "repoops/mapa/index.html": "repoops/",
    "repoops/mapa/general/index.html": "repoops/",
    "atlas/index.html": "atlas/",
    "blog/index.html": "blog/",
    "blog/done-vs-true/index.html": "blog/",
    "blog/effect-truth/index.html": "blog/",
    "blog/evidence-and-truth/index.html": "blog/",
    "open-source/index.html": "open-source/",
    "404.html": None,
}


def site_root(path):
    return "/" if path.name == "404.html" else "../" * len(path.parent.parts) or "./"


def header(path, section):
    root = site_root(path)
    home = ' aria-current="page"' if section == "" else ""
    links = []
    for destination, label in NAVIGATION.items():
        current = ""
        if destination == section:
            is_section_home = path.as_posix() == f"{destination}index.html"
            state = "page" if is_section_home else "location"
            current = f' aria-current="{state}"'
        href = destination if destination.startswith("https://") else root + destination
        links.append(f'      <a href="{href}"{current}>{label}</a>')
    navigation = "\n".join(links)
    return f"""<a class="site-skip" href="#main">Saltar al contenido</a>
<header class="site-header">
  <div class="site-frame site-header__inner">
    <a class="site-brand" href="{root}" aria-label="BARANES, inicio"{home}>
      <img src="{root}assets/baranes-symbol-teal.svg" width="38" height="38" alt="">
      <span>BARANES</span>
    </a>
    <nav class="site-nav" aria-label="Principal">
{navigation}
    </nav>
  </div>
</header>"""


def footer(path):
    return f"""<footer class="site-footer">
  <div class="site-frame site-footer__inner">
    <p>BARANES</p>
    <nav aria-label="Pie de página">
      <a href="{site_root(path)}#contacto">Contacto</a>
      <a href="https://www.linkedin.com/in/oriol-coll-salvia/">Oriol en LinkedIn</a>
    </nav>
  </div>
</footer>"""


def replace_section(html, section, fragment):
    start = f"<!-- site:{section} -->"
    end = f"<!-- /site:{section} -->"
    updated, count = re.subn(
        re.escape(start) + r".*?" + re.escape(end),
        lambda _: f"{start}\n{fragment}\n{end}",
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
        relative = Path(filename)
        page = ROOT / relative
        original = page.read_text(encoding="utf-8")
        updated = replace_section(original, "header", header(relative, section))
        updated = replace_section(updated, "footer", footer(relative))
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
