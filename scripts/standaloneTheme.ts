import type { BunPlugin } from "bun";
import type { Root, Rule } from "postcss";
import type { Node as TSelectorNode } from "postcss-selector-parser";

import { Glob } from "bun";
import { Features, transform } from "lightningcss";
import MagicString from "magic-string";
import { join } from "node:path";
import { parseSync } from "oxc-parser";
import { default as postcss } from "postcss";
import { default as selectorParser } from "postcss-selector-parser";
import { compile } from "tailwindcss";

type TNode = {
    type: string;
    start: number;
    end: number;
    [key: string]: any;
};

type TScope = {
    marker: string;
    prefix: string;
    boost: string;
};

type TIconSizes = {
    sizes: Set<number>;
    strokeWidths: Set<number>;
};

const ROOT_FONT_SIZE = 16;
const RUNTIME_CLASSES = new Set(["group", "peer"]);
const CLASS_JOINERS = new Set(["macroJoin", "classJoiner"]);
const MARKED_SOURCES = new Set(["lucide-react", "@root/core"]);
const NON_CLASS_LITERALS = new Set([
    "blur",
    "border",
    "ease-out",
    "group",
    "hidden",
    "inline",
    "table"
]);
const TARGETS = {
    chrome: 111 << 16,
    firefox: 128 << 16,
    safari: (16 << 16) | (4 << 8)
};
/**
 * Names that make the output of a theme private to it.
 * @param marker Class that every element of the theme gets.
 * @returns The marker, the prefix of the other names, and the selector part that
 * wins over the selectors of the app.
 */
const createScope = (marker: string): TScope => ({
    marker,
    prefix: `${marker}-`,
    boost: `:not(#${marker}#${marker}#${marker})`
});

/**
 * Writes the rules that undo what the app sets on elements of the theme.
 * @param scope Names of the theme.
 * @returns The stylesheet.
 */
const createResetCss = ({ marker }: TScope) => `
.${marker}, .${marker}::before, .${marker}::after { all: revert }
.${marker}::placeholder { all: revert }
.${marker}::file-selector-button { all: revert }
svg.${marker} {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
}
svg.${marker} * {
    animation: none;
    display: inline;
    fill: inherit;
    filter: none;
    opacity: 1;
    stroke: inherit;
    stroke-dasharray: inherit;
    stroke-linecap: inherit;
    stroke-linejoin: inherit;
    stroke-width: inherit;
    transform: none;
    transition: none;
    visibility: inherit;
}
`;

/**
 * Writes the text defaults of the outermost elements of the theme.
 * @param scope Names of the theme.
 * @returns The stylesheet.
 */
const createBoundaryCss = ({ marker }: TScope) => `
:where(:not(.${marker})) > .${marker}:not(${marker}-boundary) {
    -webkit-tap-highlight-color: transparent;
    -webkit-text-size-adjust: 100%;
    font-size: 16px;
    font-style: normal;
    font-variant: normal;
    font-weight: 400;
    letter-spacing: normal;
    line-height: 1.5;
    tab-size: 4;
    text-align: start;
    text-indent: 0;
    text-shadow: none;
    text-transform: none;
    white-space: normal;
    word-spacing: normal;
}
`;

/**
 * Visits a syntax tree node and everything below it, parents first.
 * @param node Node to start from.
 * @param visit Called with each node and its ancestors, closest one last.
 * @param ancestors Ancestors of `node`.
 */
const walk = (
    node: TNode,
    visit: (node: TNode, ancestors: Array<TNode>) => void,
    ancestors: Array<TNode> = []
) => {
    visit(node, ancestors);

    const nextAncestors = [...ancestors, node];

    for (const value of Object.values(node)) {
        for (const child of Array.isArray(value) ? value : [value]) {
            if (typeof child?.type === "string") {
                walk(child, visit, nextAncestors);
            }
        }
    }
};

/**
 * Tells whether a string literal holds class names: it is an array item, an
 * argument of a class joiner, the value of a `className` attribute, or a value
 * of an object whose variable name mentions classes.
 * @param node The string literal.
 * @param ancestors Ancestors of the literal, closest one last.
 * @returns `true` when the literal holds class names.
 */
const isClassLiteral = (node: TNode, ancestors: Array<TNode>) => {
    let child = node;

    for (const parent of ancestors.toReversed()) {
        switch (parent.type) {
            case "ArrayExpression":
                return true;

            case "CallExpression":
                if (child === parent.callee) {
                    return false;
                }

                if (CLASS_JOINERS.has(parent.callee.name)) {
                    return true;
                }

                if (parent.callee.property?.name !== "freeze") {
                    return false;
                }
                break;

            case "JSXAttribute":
                return /className$/i.test(parent.name.name);

            case "ConditionalExpression":
                if (child === parent.test) {
                    return false;
                }
                break;

            case "Property":
                if (child === parent.key) {
                    return false;
                }
                break;

            case "MemberExpression":
                if (child !== parent.object) {
                    return false;
                }
                break;

            case "VariableDeclarator":
                return /class/i.test(parent.id.name ?? "");

            case "LogicalExpression":
            case "ObjectExpression":
            case "ParenthesizedExpression":
            case "JSXExpressionContainer":
                break;

            default:
                return false;
        }

        child = parent;
    }

    return false;
};

/**
 * Adds the marker class to an element, whatever its other classes are.
 * @param code Source being edited.
 * @param element The opening element.
 * @param scope Names of the theme.
 */
const markElement = (code: MagicString, element: TNode, scope: TScope) => {
    const attributes: Array<TNode> = element.attributes;
    const className = attributes.find(
        (attribute) => attribute.name?.name === "className"
    );
    const spreads = attributes.filter(
        (attribute) => attribute.type === "JSXSpreadAttribute"
    );

    if (className?.value.type === "Literal") {
        code.appendLeft(className.value.start, `{"${scope.marker} " + `);
        code.appendRight(className.value.end, "}");
    } else if (className) {
        const { expression } = className.value;

        code.appendLeft(expression.start, `["${scope.marker}", `);
        code.appendRight(expression.end, `].filter(Boolean).join(" ")`);
    } else if (spreads.length === 0) {
        code.appendLeft(element.name.end, ` className="${scope.marker}"`);
    } else {
        const inherited = spreads.map(
            ({ argument }) =>
                `(${code.original.slice(argument.start, argument.end)}).className`
        );

        code.appendLeft(
            attributes.at(-1)!.end,
            ` className={["${scope.marker}", ${inherited.join(", ")}].filter(Boolean).join(" ")}`
        );
    }
};

/**
 * Prefixes and scopes the selectors of a rule, so that it can only match
 * elements rendered by the theme and wins over the selectors of the app.
 * @param rule Rule to change.
 * @param scope Names of the theme.
 */
const isolateRule = (rule: Rule, scope: TScope) => {
    rule.selector = selectorParser((root) => {
        root.walkClasses((node) => {
            if (node.value !== scope.marker) {
                node.value = `${scope.prefix}${node.value}`;
            }
        });
        root.each((selector) => {
            const nodes = selector.nodes;
            const start =
                nodes.findLastIndex((node) => node.type === "combinator") + 1;
            const subject = nodes.slice(start);
            const isMarked = nodes.some(
                (node) => node.type === "class" && node.value === scope.marker
            );
            const pseudoElement = subject.find((node) =>
                selectorParser.isPseudoElement(node)
            );
            const suffix = selectorParser().astSync(
                `${!isMarked ? `.${scope.marker}` : ""}${scope.boost}`
            ).first.nodes as Array<TSelectorNode>;

            for (const node of [...suffix]) {
                if (pseudoElement) {
                    selector.insertBefore(
                        pseudoElement as never,
                        node as never
                    );
                } else {
                    selector.append(node as never);
                }
            }
        });
    }).processSync(rule.selector, { lossless: false });
};

/**
 * Checks that a stylesheet can not reach anything outside the theme.
 * @param css The final stylesheet.
 * @param scope Names of the theme.
 * @throws When a rule, variable or animation is not private to the theme.
 */
const assertIsolated = (css: string, scope: TScope) => {
    const root = postcss.parse(css);

    root.walkAtRules((atRule) => {
        const isPrivate =
            ["media", "supports", "container"].includes(atRule.name) ||
            (atRule.name === "keyframes" &&
                atRule.params.startsWith(scope.prefix)) ||
            (atRule.name === "property" &&
                atRule.params.startsWith(`--${scope.prefix}`));

        if (!isPrivate) {
            throw new Error(`Leaking @${atRule.name} ${atRule.params}`);
        }
    });
    root.walkDecls(/^--/, (declaration) => {
        if (!declaration.prop.startsWith(`--${scope.prefix}`)) {
            throw new Error(`Leaking variable ${declaration.prop}`);
        }
    });
    root.walkRules((rule) => {
        const parent = rule.parent;

        if (parent?.type === "atrule" && "name" in parent) {
            if (parent.name === "keyframes") {
                return;
            }
        }

        const isVariables = rule.nodes.every(
            (node) => node.type === "decl" && node.prop.startsWith("--")
        );

        selectorParser((selectors) => {
            selectors.each((selector) => {
                const text = String(selector).trim();
                const start =
                    selector.nodes.findLastIndex(
                        (node) => node.type === "combinator"
                    ) + 1;
                const hasMarker = (nodes: Array<TSelectorNode>) =>
                    nodes.some(
                        (node) =>
                            node.type === "class" && node.value === scope.marker
                    );
                const isPrivate =
                    hasMarker(selector.nodes.slice(start)) ||
                    text.startsWith(`svg.${scope.marker}`) ||
                    ([":root", ":host"].includes(text) && isVariables);

                if (!isPrivate) {
                    throw new Error(`Leaking selector ${text}`);
                }
            });
            selectors.walkClasses(({ value }) => {
                if (value !== scope.marker && !value.startsWith(scope.prefix)) {
                    throw new Error(`Leaking class ${value}`);
                }
            });
        }).processSync(rule.selector);
    });
};

/**
 * Rewrites Tailwind's output so that it is private to the theme: no cascade
 * layers, page-wide rules, shared names, or units tied to the app's root size.
 * @param root Parsed stylesheet, changed in place.
 * @param scope Names of the theme.
 */
const isolateStylesheet = (root: Root, scope: TScope) => {
    const keyframes = new Set<string>();

    root.walkAtRules("layer", (layer) => {
        if (!layer.nodes) {
            layer.remove();
        } else if (layer.params === "properties") {
            root.prepend(layer.nodes);
            layer.remove();
        } else {
            if (layer.params === "utilities") {
                layer.before(postcss.parse(createBoundaryCss(scope)).nodes);
            }

            layer.replaceWith(layer.nodes);
        }
    });
    root.prepend(postcss.parse(createResetCss(scope)).nodes);
    root.walkAtRules("keyframes", (atRule) => {
        keyframes.add(atRule.params);
        atRule.params = `${scope.prefix}${atRule.params}`;
    });
    root.walkAtRules("property", (atRule) => {
        atRule.params = atRule.params.replace(/^--/, `--${scope.prefix}`);
    });
    root.walkAtRules("container", (atRule) => {
        atRule.params = atRule.params.replace(
            /^(?!not\b|style\b)([a-z][\w-]*)/i,
            `${scope.prefix}$1`
        );
    });
    root.walkRules((rule) => {
        const parent = rule.parent;

        if (parent?.type === "atrule" && "name" in parent) {
            if (parent.name === "keyframes") {
                return;
            }
        }

        if (/^(:root|:host|html)\b/.test(rule.selector)) {
            const isVariables = rule.nodes.every(
                (node) => node.type === "decl" && node.prop.startsWith("--")
            );

            if (!isVariables) {
                rule.remove();
            }

            return;
        }

        isolateRule(rule, scope);
    });
    root.walkDecls((declaration) => {
        if (
            /^(--.*animate.*|animation|animation-name)$/.test(declaration.prop)
        ) {
            declaration.value = declaration.value.replace(
                /(?<![\w-])[a-z][\w-]*/gi,
                (name) =>
                    keyframes.has(name) ? `${scope.prefix}${name}` : name
            );
        }

        if (/^container(-name)?$/.test(declaration.prop)) {
            declaration.value = declaration.value.replace(
                /^(?!none\b)([a-z][\w-]*)/i,
                `${scope.prefix}$1`
            );
        }

        declaration.prop = declaration.prop.replace(/^--/, `--${scope.prefix}`);
        declaration.value = declaration.value
            .replace(/(?<![\w-])--(?=[a-z])/gi, `--${scope.prefix}`)
            .replace(
                /(?<![\w-])(-?\d*\.?\d+)rem\b/g,
                (_, size: string) => `${Number(size) * ROOT_FONT_SIZE}px`
            );
    });
};

/**
 * Prepares a build of the theme for apps without Tailwind. Its class names are
 * renamed and its stylesheet is private, so neither the app nor the theme can
 * change the look of the other.
 * @param root Absolute path of the project.
 * @param theme Folder of the theme in `src/themes`.
 * @param marker Class that every element of the theme gets, and the prefix of its
 * other names.
 * @returns The Bun plugin that renames the classes, and the stylesheet.
 */
export const createStandaloneTheme = async (
    root: string,
    theme: string,
    marker: string
) => {
    const scope = createScope(marker);
    const themesFolder = join(root, "src/themes");
    const themeCss = await Bun.file(
        join(themesFolder, theme, "theme.css")
    ).text();
    const tailwindCss = await Bun.file(
        Bun.resolveSync("tailwindcss/index.css", root)
    ).text();
    const inputCss = `${tailwindCss}\n${themeCss.replace(/@source[^;]*;/g, "")}`;
    const checker = await compile(inputCss);
    const knownTokens = new Map<string, boolean>();
    const usedTokens = new Set<string>();
    const icons: TIconSizes = { sizes: new Set(), strokeWidths: new Set() };
    const sources = new Map<string, string>();

    /**
     * Tells whether Tailwind generates CSS for a class name.
     * @param token The class name.
     * @returns `true` when it does, or when other classes refer to it.
     */
    const isTailwindClass = (token: string) => {
        if (!knownTokens.has(token)) {
            const before = checker.build([]);

            knownTokens.set(token, checker.build([token]) !== before);
        }

        return knownTokens.get(token) || RUNTIME_CLASSES.has(token);
    };

    /**
     * Renames the classes of a component file and marks its elements.
     * @param path Absolute path of the file.
     * @param source Content of the file.
     * @returns The new content.
     * @throws When a class name is found where it can not be renamed safely.
     */
    const transformSource = (path: string, source: string) => {
        const { program, errors } = parseSync(path, source);
        const code = new MagicString(source);
        const markedNames = new Set<string>();

        if (errors.length > 0) {
            throw new Error(`Can not parse ${path}: ${errors[0]?.message}`);
        }

        walk(program as unknown as TNode, (node, ancestors) => {
            if (
                node.type === "ImportDeclaration" &&
                MARKED_SOURCES.has(node.source.value)
            ) {
                for (const specifier of node.specifiers) {
                    markedNames.add(specifier.local.name);
                }
            }

            if (node.type === "JSXOpeningElement") {
                const name: string = node.name.name ?? "";

                if (/^[a-z]/.test(name) || markedNames.has(name)) {
                    markElement(code, node, scope);
                }

                for (const attribute of node.attributes as Array<TNode>) {
                    const value = attribute.value?.expression?.value;

                    if (typeof value !== "number" || !markedNames.has(name)) {
                        continue;
                    }

                    if (attribute.name.name === "size") {
                        icons.sizes.add(value);
                    }

                    if (attribute.name.name === "strokeWidth") {
                        icons.strokeWidths.add(value);
                    }
                }
            }

            if (node.type === "Literal" && typeof node.value === "string") {
                const tokens = node.value.split(/\s+/).filter(Boolean);
                const classes = tokens.filter(isTailwindClass);

                if (classes.length === 0) {
                    return;
                }

                if (!isClassLiteral(node, ancestors)) {
                    if (NON_CLASS_LITERALS.has(node.value)) {
                        return;
                    }

                    throw new Error(
                        `"${node.value}" in ${path} looks like a class name, but is not used as one`
                    );
                }

                classes.forEach((token) => usedTokens.add(token));
                code.overwrite(
                    node.start,
                    node.end,
                    JSON.stringify(
                        tokens
                            .map((token) =>
                                isTailwindClass(token)
                                    ? `${scope.prefix}${token}`
                                    : token
                            )
                            .join(" ")
                    )
                );
            }
        });

        return code.toString();
    };

    for (const pattern of [`${theme}/*.tsx`, "shared/*Classes.ts"]) {
        const files = [...new Glob(pattern).scanSync({ cwd: themesFolder })];

        if (files.length === 0) {
            throw new Error(`No theme files match ${pattern}`);
        }

        for (const file of files) {
            const path = join(themesFolder, file);

            sources.set(
                path,
                transformSource(path, await Bun.file(path).text())
            );
        }
    }

    const iconCss = [
        ...[...icons.sizes].map(
            (size) =>
                `svg:where([width="${size}"]) { width: ${size}px; height: ${size}px }`
        ),
        ...[...icons.strokeWidths].map(
            (width) =>
                `svg:where([stroke-width="${width}"]) { stroke-width: ${width} }`
        )
    ].join("\n");
    const generated = (await compile(inputCss)).build([...usedTokens]);
    const flattened = transform({
        filename: "theme.css",
        code: Buffer.from(`@layer base {\n${iconCss}\n}\n${generated}`),
        include: Features.Nesting,
        exclude: Features.LightDark,
        targets: TARGETS
    });
    const stylesheet = postcss.parse(flattened.code.toString());

    isolateStylesheet(stylesheet, scope);

    const css = transform({
        filename: "styles.css",
        code: Buffer.from(stylesheet.toString()),
        minify: true,
        exclude: Features.LightDark,
        targets: TARGETS
    }).code.toString();

    assertIsolated(css, scope);

    const plugin: BunPlugin = {
        name: "standalone-theme",
        /**
         * Serves the rewritten component files to the bundler.
         * @param builder The Bun plugin builder.
         */
        setup(builder) {
            builder.onLoad(
                { filter: /[\\/]themes[\\/][^\\/]+[\\/][^\\/]+\.tsx?$/ },
                ({ path }) => {
                    const contents = sources.get(path);

                    return !contents ? undefined : { contents, loader: "tsx" };
                }
            );
        }
    };

    return { css, plugin };
};
