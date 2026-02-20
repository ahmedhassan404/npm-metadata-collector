
import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';
import readline from 'readline';

const __dirname = path.resolve();
const RESULT_DIR = path.join(__dirname, 'result');
const SOURCE_FILE = path.join(__dirname, 'top-packages.json');
const JSON_PATH = path.join(RESULT_DIR, 'metadata-results.json');

const question = (prompt) => new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(prompt, answer => { rl.close(); res(answer.trim()); });
});

const str = v => (v == null ? '' : typeof v === 'string' ? v : JSON.stringify(v));
const arr = v => (Array.isArray(v) ? v : []);
const keys = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v) : []);

function ensureDir() { if (!fs.existsSync(RESULT_DIR)) fs.mkdirSync(RESULT_DIR, { recursive: true }); }
function saveJSON(results) { ensureDir(); fs.writeFileSync(JSON_PATH, JSON.stringify(results, null, 2)); }
function loadExistingResults() {
    if (fs.existsSync(JSON_PATH)) {
        try {
            const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf-8'));
            if (Array.isArray(data)) return data;
        } catch { }
    }
    return [];
}

async function fetchPackageMetadata(pkgName) {
    try {
        const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(pkgName)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const reg = await res.json();

        const targetVersion = reg['dist-tags']?.latest || Object.keys(reg.versions || {})[0];
        const versionData = reg.versions?.[targetVersion];

        let license = null;
        if (versionData?.license) {
            if (typeof versionData.license === 'string') license = versionData.license;
            else if (versionData.license.type) license = versionData.license.type;
            else if (Array.isArray(versionData.license)) {
                license = versionData.license.map(l => typeof l === 'string' ? l : l.type).join(', ');
            }
        }

        return {
            name: reg.name,
            version: targetVersion,
            description: versionData?.description || reg.description || '',
            main: versionData?.main || 'index.js',
            repository: versionData?.repository || reg.repository,
            homepage: versionData?.homepage || reg.homepage,
            license: license || reg.license || 'UNKNOWN',
            keywords: versionData?.keywords || reg.keywords || [],
            author: versionData?.author || reg.author,
            maintainers: reg.maintainers || [],
            versions: reg.versions || {},
            'dist-tags': reg['dist-tags'] || {},
            time: reg.time || {},
            readme: reg.readme || '',
            readmeFilename: reg.readmeFilename || 'README.md'
        };
    } catch (err) {
        console.error(`Failed to fetch "${pkgName}": ${err.message}`);
        return null;
    }
}

async function main() {
    if (!fs.existsSync(SOURCE_FILE)) {
        console.error(`Source file not found: ${SOURCE_FILE}`);
        process.exit(1);
    }

    const allPackages = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf-8'));
    const totalPackages = allPackages.length;
    console.log(`Loaded ${totalPackages} packages from top-packages.json`);

    const input = await question(`How many packages do you want to collect? (1–${totalPackages}): `);
    let numPackages = input.toLowerCase() === 'all' ? totalPackages : parseInt(input, 10);
    if (isNaN(numPackages) || numPackages < 1 || numPackages > totalPackages) {
        console.error(`Invalid input. Enter a number between 1 and ${totalPackages}.`);
        process.exit(1);
    }

    const pkgSlice = allPackages.slice(0, numPackages);
    console.log(`Collecting metadata for ${pkgSlice.length} packages`);

    const results = loadExistingResults();
    const alreadySaved = new Set(results.map(r => r.name));
    let newCount = 0;

    const CONCURRENCY = 10;
    const queue = [...pkgSlice];
    async function worker() {
        while (queue.length) {
            const pkg = queue.shift().package;
            if (alreadySaved.has(pkg)) continue;

            const data = await fetchPackageMetadata(pkg);
            if (data) {
                results.push(data);
                newCount++;
                saveJSON(results);
            }
        }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

    console.log(`Done! ${results.length} packages total (${newCount} new this run).`);
    console.log(`JSON saved → ${JSON_PATH}`);
}

main();