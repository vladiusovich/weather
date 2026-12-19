// Finds wrong token names and style syntax: TypeScript doesn't catch most of them, and the style is lost without an error.
// `tamagui check` sees only components imported from Tamagui, so the styles of our UI.* components are checked here too.
// Run: npm run check:tamagui

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { ESLint } from "eslint";
import {
    createCandidatePropertyVocabulary,
    createGrammarConfigView,
    createModifierRegistry,
    createStylePropSet,
    diagnoseStyleValueProgram,
} from "@tamagui/style-grammar/tooling";

const { version } = JSON.parse(readFileSync("node_modules/tamagui/package.json", "utf8"));

let failed = false;
try {
    // also writes the config that is read below to .tamagui
    execSync(`npx --yes @tamagui/cli@${version} check --strict`, { stdio: "inherit" });
} catch {
    failed = true;
}

const { tamaguiConfig } = JSON.parse(readFileSync(".tamagui/tamagui.config.json", "utf8"));
const config = createGrammarConfigView(tamaguiConfig);
const { registry } = createModifierRegistry(config);
const candidates = createCandidatePropertyVocabulary(config);
const styleProps = createStylePropSet(config);

const getRootName = node => (node.type === "JSXMemberExpression" ? getRootName(node.object) : node.name);

/** String values of an attribute: "a", {"a"}, {x ? "a" : "b"} */
const getStrings = (node) => {
    if (!node) return [];
    if (node.type === "JSXExpressionContainer") return getStrings(node.expression);
    if (node.type === "ConditionalExpression") return [...getStrings(node.consequent), ...getStrings(node.alternate)];
    return node.type === "Literal" && typeof node.value === "string" ? [node] : [];
};

const uiStyles = {
    create: context => ({
        JSXAttribute(node) {
            const property = node.name.name;
            if (getRootName(node.parent.name) !== "UI" || !styleProps.has(property)) return;

            for (const literal of getStrings(node.value)) {
                const options = { config, registry, candidates, strictPayloads: true };
                for (const { message } of diagnoseStyleValueProgram(property, literal.value, options)) {
                    context.report({ node: literal, message });
                }
            }
        },
    }),
};

const eslint = new ESLint({
    overrideConfig: [{
        files: ["**/*.tsx"],
        plugins: { app: { rules: { "ui-styles": uiStyles } } },
        rules: { "app/ui-styles": "error" },
    }],
    ruleFilter: ({ ruleId }) => ruleId === "app/ui-styles",
});
const results = await eslint.lintFiles(["src/**/*.tsx", "app/**/*.tsx"]);
const errors = ESLint.getErrorResults(results);

if (errors.length > 0) {
    failed = true;
    console.log((await eslint.loadFormatter("stylish")).format(errors));
} else {
    console.log("UI.*: no style problems");
}

process.exitCode = failed ? 1 : 0;
