"""Build the student book and stage its verified GitHub Pages site."""

from concurrent.futures import ThreadPoolExecutor
import csv
import hashlib
from html.parser import HTMLParser
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import unquote, urlsplit

import jupytext
import plotly
import sphinx_thebe
import yaml

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "book"
SITE = ROOT / "_site"
HTML = SITE / "main"
DOWNLOADS = (
    "cs212-setup.pdf",
    "python-quick-reference.pdf",
    "pandas-cheat-sheet.pdf",
    "plotly-quick-reference.pdf",
)
STATIC = {"DFCS_nobg.png", "pages-base.js", "pilot.css", "plot-previews.json"}

# Only named public examples belong alongside the chapters. Keep each lesson's
# test inputs isolated, even though the browser serves all pages from main/.
SAMPLE_FILES = {
    "lesson03": {"temps.txt", "c.txt", "stations.csv"},
    "lesson08": {"lesson08_gate.csv"},
    "lesson17": {"lesson17_exhibits.csv", "lesson17_zero.csv"},
    "lesson20": {"lesson20_runs.csv"},
    "lesson23": {"raw/items.csv", "raw/negative.csv", "lesson23_supplies.csv", "lesson23_batch.csv"},
    "lesson27": {"lesson27_parcels.csv", "lesson27_inspectors.csv"},
    "lesson28": {"lesson28_clips.csv"},
}


# Derive helper modules from the exact starting listings students see. Studio
# versions have separate directories because they use overlapping filenames.
MODULE_FILES = {
    "lesson11": {"signboard.py", "notices.py"},
    "lesson15": {"printing.py"},
    "lesson16": {"durations.py"},
    "lesson33": {"studio33/dispatch.py"},
    "lesson34": {"studio34/dispatch.py"},
    "lesson39": {"studio39/report.py", "studio39/dispatch.py"},
}
MODULE = re.compile(
    r"<!-- module: ([\w./]+\.py) -->\n\n```(?:\{code-cell\} )?python\n(.*?)\n```",
    re.DOTALL,
)


def lesson_files(lesson):
    """Keep blank lines, significant spaces, empty fields and final newlines exact."""
    samples = {}
    if lesson in MODULE_FILES:
        text = (SOURCE / f"{lesson}.md").read_text(encoding="utf-8")
        pairs = MODULE.findall(text)
        modules = {name: code + "\n" for name, code in pairs}
        require(
            len(pairs) == len(modules) and modules.keys() == MODULE_FILES[lesson],
            f"Check module listings in {lesson}",
        )
        for name, code in modules.items():
            compile(code, name, "exec")
        samples.update(modules)
    if lesson in SAMPLE_FILES:
        path = SOURCE / f"{lesson}-files.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        require(data.keys() == SAMPLE_FILES[lesson], f"Unexpected samples in {path.name}")
        samples.update(data)
    return samples


def all_samples():
    result = {}
    for lesson in SAMPLE_FILES.keys() | MODULE_FILES.keys():
        samples = lesson_files(lesson)
        require(result.keys().isdisjoint(samples), f"Duplicate sample in {lesson}")
        result.update(samples)
    return result


def write_samples(directory, samples):
    for name, data in samples.items():
        target = directory / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data.encode("utf-8"))


def file_preview(name, data):
    """Pair each physical line with what Python reads from these single-line records."""
    lines = data.splitlines(keepends=True)
    is_csv = name.endswith(".csv")
    header = "CSV fields as text" if is_csv else "String from readlines()"
    if name in {"stations.csv", "lesson08_gate.csv"}:
        header = "Fields from csv.reader"
    values = csv.reader(lines) if is_csv else lines
    markers = ""
    if name == "temps.txt":
        markers = '<label><input type="checkbox" checked> Mark spaces (·)</label>'
    rows = []
    for n, (line, value) in enumerate(zip(lines, values, strict=True), 1):
        raw = html.escape(line.rstrip("\n"))
        if is_csv:
            raw = raw.replace(",", ",<wbr>")
        if markers:
            raw = raw.replace(" ", '<span class="file-space"> </span>')
        rows.append(
            f'<tr><th scope="row">{n}</th>'
            f'<td><code>{raw}</code></td>'
            f'<td><code>{html.escape(repr(value))}</code></td></tr>'
        )
    return (
        '<div class="sample-file">'
        '<div class="d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">'
        f'<strong>{name}</strong>{markers}'
        f'<a href="{name}" download="{Path(name).name}" '
        f'aria-label="Download {name}">Download</a></div>'
        f'<table class="mb-0" aria-label="Contents of {name}">'
        '<thead><tr><th scope="col">Line</th><th scope="col">File contents</th>'
        f'<th scope="col">{header}</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>'
    )


def number_python_lines(page):
    """Add a visual gutter without adding text to the code copied or run by Thebe."""
    block = r'(<div class="highlight-python notranslate"><div class="highlight"><pre>)(.*?)(</pre>)'

    def number(match):
        lines = match[2].splitlines(keepends=True)
        numbered = "".join(
            f'<span class="py-lineno" aria-hidden="true" data-line="{n}"></span>{line}'
            for n, line in enumerate(lines, 1)
        )
        return match[1] + numbered + match[3]

    result, count = re.subn(block, number, page, flags=re.S)
    if count != page.count('<div class="highlight-python '):
        raise RuntimeError(
            "Unrecognized Python code layout. Check the line-number gutter."
        )
    return result


def dedupe_thebe_declarations(html):
    """Work around Sphinx 7.4 None/empty-name inline asset duplication."""
    head, separator, tail = html.partition("</head>")
    declarations = re.compile(
        r"<script>((?:let thebe|const thebe_selector)[\s\S]*?)</script>"
    )
    counts = {}
    for match in declarations.finditer(head):
        body = match.group(1).strip()
        counts[body] = counts.get(body, 0) + 1
    # Sphinx 7.4 registers these inline assets under both None and an empty name,
    # so this pinned Sphinx/Thebe combination emits each declaration twice.
    # Fail visibly if the dependency behavior changes rather than deleting unknown JS.
    if counts and set(counts.values()) != {2}:
        raise RuntimeError(
            f"Unexpected Thebe inline declaration counts: {list(counts.values())}"
        )
    seen = set()

    def first_only(match):
        body = match.group(1).strip()
        if body in seen:
            return ""
        seen.add(body)
        return match.group(0)

    cleaned = declarations.sub(first_only, head) + separator + tail
    return cleaned, sum(counts.values()) - len(counts)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag in ("a", "img", "script", "link"):
            link = attrs.get("href") or attrs.get("src")
            if link:
                self.links.append(link)


def check_pages():
    parsed = {}
    # Course pages are flat; bundled theme Jinja templates are not rendered pages.
    for path in HTML.glob("*.html"):
        page = Page()
        page.feed(path.read_text())
        parsed[path.resolve()] = page
    errors = []
    count = 0
    for path, page in parsed.items():
        for link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if target.is_dir():
                target /= "index.html"
            if not target.exists():
                errors.append(f"{path.name}: missing {link}")
            elif (
                url.fragment
                and target in parsed
                and unquote(url.fragment) not in parsed[target].ids
            ):
                errors.append(f"{path.name}: missing anchor {link}")
            count += 1
    assert not errors, errors
    return len(parsed), count


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_downloads(directory):
    """Check both the stable URLs and the copies made by MyST download roles."""
    DIRECT_DOWNLOADS = {name: SOURCE / "downloads" / name for name in DOWNLOADS}
    require(
        set(DIRECT_DOWNLOADS) == {
            "cs212-setup.pdf",
            "python-quick-reference.pdf",
            "pandas-cheat-sheet.pdf",
            "plotly-quick-reference.pdf",
        },
        "Unexpected download allowlist",
    )
    expected = {}
    for name, source in DIRECT_DOWNLOADS.items():
        require(
            source.is_file() and not source.is_symlink() and source.stat().st_size,
            f"Missing or invalid approved resource: {name}",
        )
        direct = f"downloads/{name}"
        # Sphinx names each directory with the MD5 of the relative source path.
        folder = hashlib.md5(direct.encode(), usedforsecurity=False).hexdigest()
        expected[directory / direct] = source
        expected[directory / "_downloads" / folder / name] = source
    actual = set()
    for subdir in ("downloads", "_downloads"):
        root = directory / subdir
        require(root.is_dir() and not root.is_symlink(), f"Missing or linked {subdir}")
        for path in root.rglob("*"):
            require(not path.is_symlink(), f"Linked download: {path.name}")
            if not path.is_dir():
                actual.add(path)
    require(actual == set(expected), "Missing or unexpected public download")
    for path, source in expected.items():
        require(
            path.is_file()
            and path.stat().st_nlink == 1
            and path.read_bytes() == source.read_bytes(),
            f"Public download differs: {path.relative_to(directory)}",
        )
    return len(DIRECT_DOWNLOADS)


def lesson_sources(toc):
    yield toc["root"]
    for part in toc["parts"]:
        for chapter in part["chapters"]:
            yield chapter["file"]
            for section in chapter.get("sections", []):
                yield section["file"]


def prepare(book):
    """Build in an isolated directory using just the table of contents and approved assets."""
    names = list(lesson_sources(yaml.safe_load((SOURCE / "_toc.yml").read_text())))
    require(len(names) == len(set(names)), "Duplicate chapter")
    require(
        all(
            re.fullmatch("intro|resources|workspace|lesson[0-9]{2}", name)
            for name in names
        ),
        "Unexpected chapter name",
    )
    require((SAMPLE_FILES.keys() | MODULE_FILES.keys()) <= set(names), "Orphan sample")
    manifests = {Path(f"{lesson}-files.json") for lesson in SAMPLE_FILES}
    allowed = {Path("_config.yml"), Path("_toc.yml")} | manifests
    allowed.update(Path(f"{name}.md") for name in names)
    allowed.update(Path("_static") / name for name in STATIC)
    allowed.update(Path("downloads") / name for name in DOWNLOADS)
    files = set()
    for path in SOURCE.rglob("*"):
        require(not path.is_symlink(), f"Unexpected link {path.name}")
        if not path.is_dir():
            require(
                path.is_file() and path.stat().st_nlink == 1,
                f"Not a regular file: {path.name}",
            )
            files.add(path.relative_to(SOURCE))
    require(files == allowed, f"Unexpected or missing sources: {files ^ allowed}")
    cells = []
    for path in sorted(files):
        src, dest = SOURCE / path, book / path
        if path in manifests:
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        if path.suffix != ".md":
            shutil.copyfile(src, dest)
            continue
        samples = lesson_files(path.stem)
        text = src.read_text(encoding="utf-8")
        displayed = set()
        for name in MODULE_FILES.get(path.stem, ()):
            relative = Path(name).name
            text = text.replace(
                f"<!-- module: {name} -->",
                f'<a class="example-module" href="{name}" download="{relative}">'
                f'Download {relative}</a>',
            )
            displayed.add(name)
        require("<!-- module:" not in text, f"Invalid module in {path}")
        if not text.startswith("---\njupytext:"):
            require("<!-- sample:" not in text, f"Sample needs a notebook in {path}")
            dest.write_text(text, encoding="utf-8")
            continue

        def preview(match):
            name = match[1]
            require(name in samples, f"Unlisted example in {path}: {name}")
            displayed.add(name)
            return file_preview(name, samples[name])

        notebook = jupytext.reads(text, fmt="md:myst")
        notebook.metadata["kernelspec"] = {
            "display_name": "Python 3",
            "language": "python",
            "name": "python3",
        }
        notebook.metadata["language_info"] = {"name": "python"}
        for n, cell in enumerate(notebook.cells):
            require(not cell.get("outputs"), f"Unexpected output: {path}")
            require(
                set(cell.metadata.get("tags", [])) <= {"experiment"},
                f"Unexpected tag: {path}",
            )
            if cell.cell_type == "markdown":
                cell.source = re.sub(r"<!-- sample: ([\w./]+) -->", preview, cell.source)
                require("<!-- sample:" not in cell.source, f"Invalid preview in {path}")
            if cell.cell_type == "code":
                cells.append((path.name, n, cell.source))
        require(displayed == samples.keys(), f"Missing sample preview in {path}")
        jupytext.write(notebook, dest.with_suffix(".ipynb"))
    return names, cells


def run_example(item):
    name, n, source = item
    with tempfile.TemporaryDirectory() as folder:
        write_samples(Path(folder), lesson_files(Path(name).stem))
        result = subprocess.run(
            [sys.executable, "-B", "-c", source],
            cwd=folder,
            capture_output=True,
            text=True,
            timeout=45,
        )
        require(result.returncode == 0, f"{name} cell {n}: {result.stderr}")


def stage(book):
    """Preserve the book's browser runtime at the same path as the chapters."""
    source = book / "_build/html"
    shutil.copytree(source, HTML, ignore=shutil.ignore_patterns("__pycache__"))
    shutil.copyfile(
        Path(plotly.__file__).parent / "package_data/plotly.min.js",
        HTML / "_static/plotly.min.js",
    )
    shutil.copyfile(
        Path(sphinx_thebe.__file__).parent / "_thebe_static/service-worker.js",
        HTML / "service-worker.js",
    )
    shutil.copytree(book / "downloads", HTML / "downloads", dirs_exist_ok=True)
    write_samples(HTML, all_samples())
    previews = json.loads((HTML / "_static/plot-previews.json").read_text())
    for path in HTML.glob("*.html"):
        content, _ = dedupe_thebe_declarations(path.read_text())
        # Limit ScrollSpy to the rendered Contents list. The theme's missing
        # target falls back to the whole page, including numeric SWEBook anchors.
        if 'id="pst-page-toc-nav"' in content:
            content = content.replace(
                'data-bs-target=".bd-toc-nav"', 'data-bs-target="#pst-page-toc-nav"'
            )
        # A file:// preview cannot fetch its JSON sidecar. Embed only this page's figures.
        chart_ids = sorted(set(re.findall(r'data-chart="([\w-]+)"', content)))
        if chart_ids:
            data = json.dumps({key: previews[key] for key in chart_ids}, separators=(",", ":"))
            payload = data.replace("<", "\\u003c")
            content = content.replace(
                "</body>", f'<script type="application/json" id="book-charts">{payload}</script>\n</body>'
            )
        path.write_text(number_python_lines(content))
    (SITE / "index.html").write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8">'
        '<meta http-equiv="refresh" content="0; url=main/intro.html">'
        "<title>CS 212 · Programming for Analysts</title>"
        '<a href="main/intro.html">Open the CS 212 TeachBook</a></html>\n'
    )


def verify_public(book, names):
    expected = {p.name for p in book.iterdir() if p.suffix in {".ipynb", ".md"}}
    require(
        {p.name for p in (HTML / "_sources").iterdir()} == expected,
        "Source list changed",
    )
    for name in expected:
        require(
            (HTML / "_sources" / name).read_bytes() == (book / name).read_bytes(), name
        )
        if name.endswith(".ipynb"):
            page = (HTML / (Path(name).stem + ".html")).read_text()
            require(
                page.count("const thebe_selector =") == 1, f"Check Live Code on {name}"
            )
    roots = {f"{name}.html" for name in names} | {
        "index.html",
        "genindex.html",
        "search.html",
        "searchindex.js",
        "objects.inv",
        "service-worker.js",
        ".buildinfo",
        "_sources",
        "_downloads",
        "_static",
        "downloads",
    }
    samples = all_samples()
    roots.update(Path(name).parts[0] for name in samples)
    for folder in {Path(name).parent for name in samples if "/" in name}:
        actual = {p.relative_to(HTML).as_posix() for p in (HTML / folder).rglob("*")}
        expected_files = {name for name in samples if Path(name).parent == folder}
        require(actual == expected_files, f"Unexpected file in {folder}")
    for name, data in samples.items():
        require((HTML / name).read_bytes() == data.encode("utf-8"), f"Sample differs: {name}")
    require({p.name for p in HTML.iterdir()} == roots, "Unrecognized site entries")
    public_static = {
        p.relative_to(HTML / "_static").as_posix()
        for p in (HTML / "_static").rglob("*")
        if p.is_file()
    }
    allowed = set(json.loads((ROOT / "public-static-files.json").read_text()))
    require(public_static == allowed, f"Runtime changed: {public_static ^ allowed}")
    check_downloads(HTML)
    for path in HTML.rglob("*"):
        require(not path.is_symlink(), f"Linked asset: {path}")
        if path.is_file() and path.suffix in {".html", ".md", ".ipynb", ".js", ".css", ".txt", ".csv", ".py"}:
            if "_static" in path.parts and path.name not in STATIC:
                continue
            require(
                not re.search(
                    r"/Users/|/home/runner/work/|instructor/|assessments/|SAMPLE_KEY",
                    html.unescape(path.read_text()),
                    re.I,
                ),
                f"Unexpected path in {path}",
            )
    return check_pages()


def main():
    if SITE.exists():
        require(not SITE.is_symlink(), "Unexpected output link")
        shutil.rmtree(SITE)
    with tempfile.TemporaryDirectory() as folder:
        book = Path(folder) / "book"
        names, cells = prepare(book)
        result = subprocess.run(
            [
                sys.executable,
                "-c",
                "from teachbooks.cli.main import main; main()",
                "build",
                str(book),
            ],
            cwd=folder,
            text=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )
        if result.returncode or "WARNING:" in result.stdout:
            raise RuntimeError(result.stdout)
        stage(book)
        pages, links = verify_public(book, names)
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(run_example, cells))
    print(
        f"Verified {len(cells)} examples, {pages} pages, {links} local references, "
        f"{len(DOWNLOADS)} PDF downloads and {len(all_samples())} sample files."
    )


if __name__ == "__main__":
    main()
