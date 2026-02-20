# NPM Package Metadata Collector

A Node.js CLI tool to fetch and save detailed metadata for top NPM packages from the official NPM registry.

## Overview

- Reads a `top-packages.json` list of packages.
- Prompts how many packages to collect.
- Fetches metadata concurrently (10 workers).
- Saves results in `result/metadata-results.json`.
- Supports incremental runs — skips already-saved packages.

> **Capacity:** Capable of collecting metadata for up to **3.8 million packages**.

## Metadata Collected

Includes:

- Package name, latest version, description, license, author
- Maintainers, keywords, repository, homepage
- All versions, distribution tags, publish timestamps
- Full README content

## Getting Started

### Prerequisites

- Node.js v18+
- `top-packages.json` in project root

### Install

```bash
npm install
```

### Run

```bash
npm start
```

Enter the number of packages to collect:

```text
Loaded 5000 packages from top-packages.json
How many packages do you want to collect? (1–5000): 100
```

## Project Structure

```text
data-collector/
├── main.js
├── top-packages.json
├── package.json
└── result/
    └── metadata-results.json
```