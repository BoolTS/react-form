import type { BuildConfig, BunPlugin } from "bun";

import { $, build, Glob } from "bun";
import { existsSync } from "node:fs";
import { copyFile, rm } from "node:fs/promises";
import { dirname, relative, resolve } from "node:path";
import { createStandaloneTheme } from "./scripts/standaloneTheme";

const root = import.meta.dir;
const outdir = `${root}/dist`;

/**
 * Turns `@root/*` imports of the emitted declarations into relative ones, which
 * consumers can resolve, and adds file extensions to all relative imports.
 * With `"type": "module"`, TypeScript `nodenext` consumers can only resolve
 * relative imports that have one, so the source does not have to write them.
 * @returns A promise that resolves when every declaration file is rewritten.
 */
const addDeclarationExtensions = async () => {
    for await (const file of new Glob("**/*.d.ts").scan({
        cwd: outdir,
        absolute: true
    })) {
        const content = await Bun.file(file).text();
        const newContent = content.replace(
            /((?:from |import\()")((?:\.{1,2}|@root)\/[^"]+)(")/g,
            (_, start: string, specifier: string, end: string) => {
                const target = specifier.startsWith("@root/")
                    ? resolve(outdir, specifier.slice("@root/".length))
                    : resolve(dirname(file), specifier);
                const relativePath = relative(dirname(file), target);
                const path = relativePath.startsWith(".")
                    ? relativePath
                    : `./${relativePath}`;

                if (existsSync(`${target}.d.ts`)) {
                    return `${start}${path}.js${end}`;
                }

                if (existsSync(`${target}/index.d.ts`)) {
                    return `${start}${path}/index.js${end}`;
                }

                throw new Error(`Can not resolve "${specifier}" in ${file}`);
            }
        );

        await Bun.write(file, newContent);
    }
};

await rm(outdir, { recursive: true, force: true });

const sharedCorePlugin: BunPlugin = {
    name: "shared-core",
    /**
     * Keeps the core out of theme bundles and loads it from the main entry, so
     * that themed and core elements share one form metadata store.
     * @param builder The Bun plugin builder.
     */
    setup(builder) {
        builder.onResolve({ filter: /^@root\/core$/ }, () => ({
            path: "@bool-ts/react-form",
            external: true
        }));
    }
};

const commonConfig: Omit<BuildConfig, "entrypoints"> = {
    target: "browser",
    define: { "process.env.NODE_ENV": "process.env.NODE_ENV" },
    sourcemap: "external",
    packages: "external",
    minify: true
};

/**
 * Bundles the `index.ts` of a source folder as both ESM and CJS.
 * @param folder Folder relative to `src`, and to `dist` for the output.
 * @param plugins Bun plugins to use for this entry.
 * @param outputFolder Folder relative to `dist`, when it differs from `folder`.
 * @returns A promise that resolves when both formats are written.
 */
const buildEntry = (
    folder: string,
    plugins: Array<BunPlugin> = [],
    outputFolder: string = folder
) => {
    const config: BuildConfig = {
        ...commonConfig,
        entrypoints: [resolve(root, "src", folder, "index.ts")],
        root: resolve(root, "src", folder),
        outdir: resolve(outdir, outputFolder),
        plugins
    };

    return Promise.all([
        build({ ...config, format: "cjs", naming: "[name].cjs" }),
        build({ ...config, format: "esm", naming: "[name].mjs" })
    ]);
};

/**
 * Builds a theme twice: for apps with Tailwind, and as a standalone version with
 * its own private stylesheet.
 * @param theme Folder of the theme in `src/themes`.
 * @param marker Prefix of the class names in the standalone version.
 * @returns A promise that resolves when all files of the theme are written.
 */
const buildTheme = async (theme: string, marker: string) => {
    const standalone = await createStandaloneTheme(root, theme, marker);

    await Promise.all([
        buildEntry(`themes/${theme}`, [sharedCorePlugin]),
        buildEntry(
            `themes/${theme}`,
            [sharedCorePlugin, standalone.plugin],
            `themes/${theme}-standalone`
        )
    ]);
    await Bun.write(
        `${outdir}/themes/${theme}-standalone/styles.css`,
        standalone.css
    );
    await copyFile(
        `${root}/src/themes/${theme}/theme.css`,
        `${outdir}/themes/${theme}/theme.css`
    );
};

await Promise.all([
    buildEntry("."),
    buildTheme("rego", "bool-rego"),
    buildTheme("bool-dark", "bool-dark")
]);

await $`bun run tsc --emitDeclarationOnly -p ./tsconfig.build.json`.cwd(root);
await addDeclarationExtensions();
