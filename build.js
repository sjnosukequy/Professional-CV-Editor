import path from "node:path";
import { mkdir, readdir, readFile, copyFile, rm, writeFile } from "node:fs/promises";
import { transform } from "esbuild";

const allowedFolders = [
    "./assets",
    "./fonts",
    "./style",
    "./libs",
    "./script",
    "./utils",
];

const allowedFiles = [
    "./index.html",
    "./instruction.txt",
];

const allowedTypes = ["js", "css"];
const outputFolder = "./dist";

const cwd = process.cwd();
const outputRoot = path.resolve(cwd, outputFolder);

const extensions = new Set(
    allowedTypes.map((type) => `.${type.replace(/^\./, "").toLowerCase()}`)
);

function isInside(child, parent) {
    const relative = path.relative(parent, child);
    return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
}

// Refuse to clear the working directory or any folder containing an input.
if (
    outputRoot === cwd ||
    [...allowedFolders, ...allowedFiles].some((input) =>
        isInside(path.resolve(input), outputRoot)
    )
) {
    throw new Error(`Unsafe output folder: ${outputRoot}`);
}

// Clear and recreate the output folder at script startup.
await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });

async function processFile(file) {
    const absoluteFile = path.resolve(file);

    // Avoid processing files already in the output folder.
    if (isInside(absoluteFile, outputRoot)) return;

    // Keep the file's path relative to the current working directory.
    const relativePath = path.relative(cwd, absoluteFile);
    const destination = path.join(outputRoot, relativePath);

    await mkdir(path.dirname(destination), { recursive: true });

    if (extensions.has(path.extname(file).toLowerCase())) {
        const loader = path.extname(file).toLowerCase() === ".css" ? "css" : "js";
        const source = await readFile(absoluteFile, "utf8");
        const result = await transform(source, {
            loader,
            minify: true,
            sourcefile: absoluteFile,
        });

        await writeFile(destination, result.code, "utf8");
        console.log(`Minified: ${file} -> ${destination}`);
    } else {
        await copyFile(absoluteFile, destination);
        console.log(`Copied:   ${file} -> ${destination}`);
    }
}

async function walk(folder) {
    const absoluteFolder = path.resolve(folder);

    if (isInside(absoluteFolder, outputRoot)) return;

    for (const entry of await readdir(absoluteFolder, { withFileTypes: true })) {
        const fullPath = path.join(absoluteFolder, entry.name);

        if (entry.isDirectory()) {
            await walk(fullPath);
        } else if (entry.isFile()) {
            await processFile(fullPath);
        }
    }
}

for (const folder of allowedFolders) {
    await walk(folder);
}

for (const file of allowedFiles) {
    await processFile(file);
}