// Tamagui 3 is blocked by the icon package: @tamagui/lucide-icons-2 pins @tamagui/core
// to its own version, so all @tamagui/* packages can move to 3.x only once the icons
// have a stable 3.x release. Run: npm run check:tamagui-icons

const REGISTRY = "https://registry.npmjs.org";
const ICONS = "@tamagui/lucide-icons-2";

const getJson = async (path) => {
    const response = await fetch(`${REGISTRY}/${path}`);
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    return response.json();
};

const major = version => Number(String(version).split(".")[0]);

const [iconTags, tamagui] = await Promise.all([
    getJson(`-/package/${ICONS.replace("/", "%2f")}/dist-tags`),
    getJson("tamagui/latest"),
]);
const icons = await getJson(`${ICONS.replace("/", "%2f")}/${iconTags.latest}`);
const iconsCore = icons.dependencies?.["@tamagui/core"] ?? "?";

console.log(`tamagui latest:        ${tamagui.version}`);
console.log(`${ICONS} latest: ${iconTags.latest} (needs @tamagui/core ${iconsCore})`);
if (iconTags.beta) console.log(`${ICONS} beta:   ${iconTags.beta}`);

if (major(iconTags.latest) >= 3) {
    console.log(`\nREADY: the icons have a stable ${major(iconTags.latest)}.x, Tamagui can be updated (see docs/roadmap.md).`);
} else {
    console.log("\nNOT YET: the icons have no stable 3.x, keep Tamagui on 2.x.");
}
