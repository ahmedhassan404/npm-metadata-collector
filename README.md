# 📦 NPM Package Metadata Collector

A lightweight Node.js CLI tool that fetches and stores rich metadata for top NPM packages directly from the NPM registry.

---

## 🗂️ Summary

> **NPM Package Metadata Collector** is a Node.js command-line tool designed to bulk-collect detailed metadata from the [NPM Registry](https://registry.npmjs.org) and store it locally as structured JSON.
>
> **Input:** A `top-packages.json` file containing a ranked list of NPM package names.  
> **Process:** The tool reads the list, prompts the user to choose how many packages to collect, then fetches each package's full registry data concurrently using 10 parallel workers.  
> **Output:** A single `result/metadata-results.json` file containing rich metadata for every package — including versions, maintainers, licenses, timestamps, and full README content.  
>
> The tool supports **incremental runs** — if a previous run was interrupted, it will skip already-saved packages and resume from where it left off, making it safe and efficient for large-scale collection.

---

## ✨ Features

- 🔍 Fetches detailed metadata from the official [NPM Registry](https://registry.npmjs.org)
- ⚡ Concurrent requests (10 workers) for fast bulk collection
- 💾 Incremental saving — resumes from where it left off, skipping already-collected packages
- 📁 Outputs clean, structured JSON results
- 🎛️ Interactive CLI — choose how many packages to collect per run

---

## 📋 Collected Metadata Fields

For each package, the tool collects:

| Field | Description |
|---|---|
| `name` | Package name |
| `version` | Latest published version |
| `description` | Package description |
| `license` | SPDX license identifier |
| `author` | Package author |
| `maintainers` | List of maintainers |
| `keywords` | Associated keywords |
| `repository` | Source repository URL |
| `homepage` | Project homepage |
| `versions` | All published versions |
| `dist-tags` | Distribution tags (e.g. `latest`) |
| `time` | Publish timestamps per version |
| `readme` | Full README content |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A `top-packages.json` file in the project root (list of packages to collect)

### Installation

```bash
npm install
```

### Run

```bash
npm start
```

You will be prompted to enter how many packages to collect:

```
Loaded 5000 packages from top-packages.json
How many packages do you want to collect? (1–5000): 100
```

---

## 📂 Project Structure

```
data-collector/
├── main.js               # Main entry point
├── top-packages.json     # Source list of NPM packages
├── package.json
└── result/
    └── metadata-results.json   # Collected metadata output
```

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (ESM)
- **HTTP Client**: [`node-fetch`](https://www.npmjs.com/package/node-fetch)
- **Data Source**: [NPM Registry API](https://registry.npmjs.org)

---