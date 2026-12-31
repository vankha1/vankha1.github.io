# Võ Văn Khả — Portfolio

Personal portfolio and writing site built with Jekyll and hosted on GitHub Pages.

## Local development

### Prerequisites

- Ruby and the GitHub Pages gems: `gem install github-pages`
- GNU Make. On Windows, use Git Bash, WSL, or another shell that provides `make`.

Run these commands from the repository root:

| Command | Description |
| --- | --- |
| `make` or `make help` | Show available commands. |
| `make doctor` | Check the site for common Jekyll issues. |
| `make serve` | Start a local server at <http://127.0.0.1:4000> with live reload. |
| `make serve PORT=4001` | Run the local server on another port. |
| `make build` | Build the site into `_site`. |
| `make check` | Run `doctor`, then build the site. |
| `make clean` | Remove generated Jekyll output. |

Open the URL printed by Jekyll while the server is running. Stop it with `Ctrl+C`.

## Writing and publishing a post

### 1. Create a post file

Add a Markdown file inside the folder for its category. Use the publication date and a lowercase, hyphen-separated slug:

```text
_posts/engineering-blogs/YYYY-MM-DD-short-descriptive-title.md
```

For example: `_posts/engineering-blogs/2026-12-31-designing-reliable-retries.md`. Use a unique filename for each post.

### 2. Add front matter and content

Put YAML front matter at the top of the file. Choose one category from the list below; it determines which archive page shows the post.

```markdown
---
layout: post
title: "Designing Reliable Retries"
categories: [engineering-blogs]
---

Write the introduction here.

## Explain the problem

Continue the post using Markdown.
```

Available categories:

- `system-design` — architecture, reliability, and trade-offs
- `engineering-blogs` — backend engineering and AI workflows
- `coding-practice` — coding exercises and problem-solving
- `interview` — password-gated interview study notes
- `opinion` — engineering opinions and reflections
- `archives` — career milestones and older notes

```text
_posts/
├── archives/
├── coding-practice/
├── engineering-blogs/
├── interview/
├── opinion/
├── system-design/
└── legacy/
```

Use the same category in the folder path and the `categories` front matter. The folder keeps source files organized; the front matter controls which archive page lists the post. The old starter post is kept separately in `_posts/legacy/`.

Interview posts use `layout: post`, `categories: [interview]`, and `password_gate: true` in their front matter. The Interview archive is also password-gated. The local `.env` file stores the current password and is excluded from Git. The client-side gate checks its SHA-256 hash in `assets/js/interview-gate.js`; if you change the value in `.env`, regenerate and replace that hash with:

```powershell
python -c "import hashlib; p=dict(line.strip().split('=',1) for line in open('.env',encoding='utf-8') if '=' in line)['INTERVIEW_PASSWORD']; print(hashlib.sha256(p.encode()).hexdigest())"
```

Replace `passwordHash` in `assets/js/interview-gate.js` with that hash. GitHub Pages is static, so this is only a UI gate: the hash and post content can still be inspected in the published files. Do not use it for confidential information.

The date in the filename sets the post date. Start the body with `##` headings because the post layout displays the title as the page's main heading.

### 3. Preview and check

Run `make serve`, open <http://127.0.0.1:4000>, then check the post and its category archive. Before publishing, run:

```sh
make check
```

### 4. Publish to GitHub Pages

Commit and push the post to the branch configured for GitHub Pages (this repository currently uses `master`):

```sh
git add _posts/engineering-blogs/YYYY-MM-DD-short-descriptive-title.md
git commit -m "Add post: Designing Reliable Retries"
git push origin master
```

GitHub Pages will build and publish the site after the push. Check the repository's **Actions** tab if the updated post does not appear.
