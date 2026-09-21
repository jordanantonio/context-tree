# context-tree

[![CI](https://github.com/jordanantonio/context-tree/actions/workflows/ci.yml/badge.svg)](https://github.com/jordanantonio/context-tree/actions/workflows/ci.yml)

Find the files that consume your LLM context window, compare two revisions and build a prompt from the files you want. Scans and tokenization run locally. No API key is required.

![Interactive token treemap, folder selection, and context gauge](docs/explorer.png)

## Quick start

Use Node.js 22.14 or newer, npm and Git. Build from this checkout and link the executable for use in other repositories.

```sh
git clone https://github.com/jordanantonio/context-tree.git
cd context-tree
npm ci
npm run build
npm link
context-tree scan . --depth 2 --top 5
context-tree ui .
```

You can also skip linking and run `node dist/cli/index.js scan .`. Run `context-tree --help` or add `--help` to any command.

## Measure a repository

```sh
context-tree scan ../my-project --model gpt-5 --depth 3
context-tree scan . --include 'src/**/*.ts' --exclude '**/*.test.ts' --min-tokens 100
context-tree scan . --json > ../tree.json
context-tree scan . --fast --csv > ../files.csv
```

The terminal shows the largest siblings first, with bars and percentages relative to the filtered repository total. The largest-files list includes files below the displayed depth. The final table compares the same total against six context windows.

| Scan option | Effect                                                                                |
| ----------- | ------------------------------------------------------------------------------------- |
| `--depth N` | Limit terminal nesting. Zero shows only the root in the tree.                         |
| `--top N`   | Show N largest files. Defaults to 10. Zero hides the list.                            |
| `--json`    | Emit the full nested tree without file contents.                                      |
| `--csv`     | Emit one row per file with path, language, tokens, bytes, lines and percent of total. |

### Shared options

All four commands accept these options. Paths default to the current directory. Quote globs to keep your shell from expanding them.

| Option           | Effect                                              |
| ---------------- | --------------------------------------------------- |
| `--model NAME`   | Choose a tokenizer from the table below.            |
| `--fast`         | Override the tokenizer with a lightweight estimate. |
| `--include GLOB` | Include files matching any repeated pattern.        |
| `--exclude GLOB` | Drop matching files or directories. Exclusions win. |
| `--min-tokens N` | Omit smaller files before rolling up totals.        |

Globs use forward slashes relative to the scan root. For example, `--include '**/*.ts' --include '**/*.tsx'` keeps both extensions. The scanner reads nested `.gitignore` and `.contextignore` files in that order at each level. A child can override inherited rules for reachable files. Ignored directories are pruned. Rules above the scan root and global Git exclusions are outside the scan.

Put project-specific exclusions in `.contextignore` using Git ignore syntax.

```gitignore
generated/
**/*.snap
private/
*.pem
```

Built-in exclusions include Git metadata, dependencies, build output, lockfiles, .env files, common media and archives. Symlinks and files containing a NUL byte are skipped. Remaining files are decoded as UTF-8. Review the [defaults](src/scanner/defaults.ts) if a file seems to be missing.

## Explore and select files

```sh
context-tree ui . --model claude
context-tree ui ../my-project --no-open --port 4173
context-tree ui . --out ../report.html
```

The default command opens a snapshot on a random loopback port. Stop the server with Ctrl+C. Use `--no-open` to print the URL without launching a browser. The `--out` option writes one self-contained HTML file that works offline.

- Tile area represents tokens. Open a folder to zoom in and use the breadcrumbs to go back. Large tiles preview the next level. Folder colors reflect the language contributing the most tokens. Switch to density for tokens per byte.
- Toggle individual files or whole folders. The context gauge and export buttons include selected files across all folders. Search and extension filters only change the current table view. Click a column header to reverse its sort order.
- Switch the target window to simulate capacity and input cost. The scan's tokenizer stays fixed. Choose XML or Markdown and copy or download the selection.

**Reports embed all scanned source text, including files you later uncheck.** Review exclusions before generating or sharing reports or bundles. Ignore rules cannot detect every secret. Save artifacts outside the scan root to keep them out of future scans.

## Compare revisions

```sh
context-tree diff HEAD~1 HEAD
context-tree diff main feature-branch --include 'src/**' --json
```

Run inside the Git repository. Both refs are measured at the repository root with their own ignore files, without changing the checkout. Changes are ordered by absolute token delta. Renames appear as removal and addition. Uncommitted edits are excluded.

## Pack a prompt

```sh
context-tree bundle . --include 'src/**' --budget 50000 --out ../context.xml
context-tree bundle . --format markdown --exclude 'tests/**' > ../context.md
```

XML is the default. Without `--out`, the bundle goes to stdout. Without `--budget`, all filtered files are included. The packer walks the tree in descending sibling order, skips whole files that do not fit and verifies the final serialized prompt, including paths, escapes and wrappers. It emits an empty string when nothing fits. This greedy selection can leave room unused. A budget measured by an estimator is approximate for the actual provider.

## Counts and costs

| Model name                                | Method                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| `o200k_base` (default), `gpt-4o`, `gpt-5` | o200k_base BPE via gpt-tokenizer                                                            |
| `cl100k_base`, `gpt-4`                    | cl100k_base BPE via gpt-tokenizer                                                           |
| `claude`                                  | Anthropic's legacy BPE, an estimate for newer Claude models                                 |
| `gemini`                                  | o200k_base scaled by 4 / 3.8 and rounded per file                                           |
| `fast`                                    | One unit per ASCII character, four per non-ASCII code point, divided by four and rounded up |

The scan sums individual file counts. Leave room for instructions, formatting, chat overhead and output. The model catalog uses illustrative input rates in USD per million tokens. Claude 200K and 1M use $3, GPT 128K and 256K use $2.50, and Gemini 1M and 2M use $1.25. These are configurable examples in [windows.ts](src/models/windows.ts). Check your provider for current rates and limits.

## Development

```sh
npm ci
npx tsc --noEmit
npm test
npm run build
npm run smoke
npx playwright install --only-shell chromium
npm run smoke:web
```

The build compiles the Node CLI and inlines the React application and Tailwind styles with Vite. The smoke checks run the compiled CLI against this repository and exercise a generated report in offline Chromium.

### Architecture

- [Scanner](src/scanner) walks disk entries or [Git snapshots](src/git), applies exclusions and calculates metadata. A bottom-up pass totals children. A top-down pass assigns repository shares.
- [Tokenizers](src/tokenizers) supply a count function to the scanner and [budget packer](src/bundle). Exact vocabularies load on demand.
- [CLI commands](src/cli) format measurements, compare Git trees and emit bundles or [reports](src/report). Plain scans discard content after counting.
- [Web explorer](web) partitions the available rectangle into strips with a squarified layout. File paths key the shared selection. Browser exports reuse the CLI serializers. Large reports retain source in memory.

## License

[MIT](LICENSE)
