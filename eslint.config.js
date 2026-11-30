// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
    expoConfig,
    {
        ignores: ["dist/*", "expo-env.d.ts"],
    },
    {
        rules: {
            "indent": ["error", 4, { "SwitchCase": 1 }],
            "quotes": ["warn", "double", { "avoidEscape": true }],
            "max-len": ["error", { "code": 140, "tabWidth": 4, "ignoreComments": true }],
            "semi": ["error", "always"],
            "no-unused-vars": "off",
            "no-shadow": "off",
            "no-debugger": 1,
            "linebreak-style": 0,
            "quote-props": 0,
            "no-tabs": 0,
            "react/jsx-filename-extension": [1, { "extensions": [".jsx", ".tsx"] }],
            "react/react-in-jsx-scope": 0,
            "react/jsx-props-no-spreading": 0,
            "react/require-default-props": 0,
            "react/function-component-definition": [2, { "namedComponents": "arrow-function" }],
            "react/jsx-indent": ["error", 4],
            "react/jsx-indent-props": ["error", 4],
            "import/prefer-default-export": 0,
            "import/extensions": [
                "error",
                "ignorePackages",
                {
                    "js": "never",
                    "jsx": "never",
                    "ts": "never",
                    "tsx": "never",
                },
            ],
            "no-use-before-define": "off",
            "no-underscore-dangle": 0,
            "class-methods-use-this": 1,
            "camelcase": 1,
            "no-undef": 0,
            "arrow-body-style": 0,
            "import/no-unresolved": [2, { "ignore": ["^@"] }],
            "global-require": 1,
            "prefer-destructuring": 0,
            "react/destructuring-assignment": 0,
        },
    },
    {
        // the @typescript-eslint plugin is registered only for TS files in eslint-config-expo
        files: ["**/*.ts", "**/*.tsx"],
        rules: {
            "@typescript-eslint/no-use-before-define": ["error"],
            "@typescript-eslint/no-empty-interface": 0,
            "@typescript-eslint/no-var-requires": 1,
            "@typescript-eslint/no-non-null-assertion": 0,
            "@typescript-eslint/no-unused-vars": [1],
            "@typescript-eslint/no-shadow": "error",
        },
    },
]);
