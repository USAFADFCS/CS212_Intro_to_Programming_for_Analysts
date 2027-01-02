# CS 212 · Introduction to Programming for Analysts

[Open the Spring 2027 TeachBook](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/intro.html) · [Resources](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/resources.html) · [Workspace help](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/workspace.html)

USAFA · Department of Computer and Cyber Sciences · ESCS CS212 Team

Lessons 1–29 are available. Blocks 4 and 5 list the lesson titles and link to placeholders until those blocks are released.

| Block | Lessons |
|---|---|
| [Programming foundations](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/lesson01.html) | 1–10 |
| [Software development](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/lesson11.html) | 11–19 |
| [Programming with data](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/lesson20.html) | 20–29 |
| [Analytical applications](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/lesson30.html) | 30–38 |
| [Final project integration](https://usafadfcs.github.io/CS212_Intro_to_Programming_for_Analysts/main/lesson39.html) | 39–41 |

Use the rocket menu on a lesson with runnable examples to try Live Code.
For practice and submissions, use the repositories your instructor assigns.

## Maintaining the book

This repository is public. Keep classroom submissions, instructor notes,
grading files and credentials out of the repository and its history.

Edit the Markdown chapters in `book/` and their order in `book/_toc.yml`.
Keep each runnable chapter's Jupytext header. Public images and interactive
examples live under `book/_static/`. The setup guide and quick references
are in `book/downloads/`.

For small data files, put the exact strings in `book/lessonNN-files.json`
and list the public filenames in `SAMPLE_FILES` in `build.py`. Put
`<!-- sample: filename.csv -->` on its own line above the reader. Serve
and open the chapter over HTTP so Live Code can fetch the same file
that supplies the preview and download. Give outputs different names.
For a worked example that imports a local module, list the filename
in `MODULE_FILES` and put `<!-- module: helper.py -->` a blank line
above the complete Python listing. The build creates the module from
the listing. Only use public examples, never assignment files.

Use a Python 3.12 virtual environment to build the site. The course's Python
3.11.4 environment is for student programming.

```sh
python -m pip install -r requirements.txt
python build.py
python -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Visit [the local book](http://127.0.0.1:8000/main/intro.html).
The build generates fresh notebooks in a temporary directory, checks the
examples, links and allowed files, and writes `_site/`. Commit source edits
only. GitHub Actions publishes the verified site when changes reach `main`.
The Pages home redirects to the book's introduction.
