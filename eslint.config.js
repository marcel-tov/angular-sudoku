'use strict';

const js = require('@eslint/js');
const stylistic = require('@stylistic/eslint-plugin');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const vitestPlugin = require('@vitest/eslint-plugin');
const globals = require('globals');

// ── Shared rules (apply to all JS and TS files) ───────────────────────────

const jsRules = {
    '@stylistic/arrow-parens': ['error', 'as-needed'],
    '@stylistic/comma-dangle': ['error', 'always-multiline'],
    'complexity': ['error', {max: 20}],
    'constructor-super': 'error',
    'default-case': 'error',
    'dot-notation': 'error',
    '@stylistic/eol-last': 'error',
    'eqeqeq': ['error', 'smart'],
    'guard-for-in': 'error',
    'id-denylist': ['error', 'any', 'number', 'string', 'Boolean', 'boolean'],
    'id-match': 'error',
    '@stylistic/indent': ['error', 4, {
        FunctionDeclaration: {parameters: 'first'},
        FunctionExpression: {parameters: 'first'},
        SwitchCase: 1,
    }],
    '@stylistic/keyword-spacing': 'error',
    'max-classes-per-file': ['error', 1],
    '@stylistic/max-len': ['error', {ignorePattern: '^import\\s.+\\sfrom\\s.+;$', ignoreUrls: true, code: 140}],
    '@stylistic/new-parens': 'error',
    'no-bitwise': 'error',
    'no-caller': 'error',
    'no-cond-assign': 'error',
    'no-console': ['error', {allow: ['warn', 'error']}],
    'no-debugger': 'error',
    'no-duplicate-imports': 'error',
    'no-empty': 'error',
    'no-eval': 'error',
    'no-fallthrough': 'error',
    'no-irregular-whitespace': 'error',
    '@stylistic/no-multiple-empty-lines': ['error', {max: 1}],
    'no-new-wrappers': 'error',
    'no-redeclare': 'error',
    'no-sparse-arrays': 'error',
    'no-template-curly-in-string': 'error',
    'no-throw-literal': 'error',
    '@stylistic/no-trailing-spaces': 'error',
    'no-undef-init': 'error',
    'no-unsafe-finally': 'error',
    'no-unsafe-optional-chaining': 'error',
    'no-unused-expressions': ['error', {allowShortCircuit: true}],
    'no-unused-labels': 'error',
    'no-var': 'error',
    '@stylistic/list-style': ['error', {singleLine: {spacing: 'never'}}],
    'object-shorthand': 'error',
    'one-var': ['error', 'never'],
    '@stylistic/padding-line-between-statements': ['error', {blankLine: 'always', prev: '*', next: 'return'}],
    'prefer-arrow-callback': 'error',
    'prefer-const': 'error',
    'prefer-object-spread': 'error',
    'prefer-spread': 'warn',
    'prefer-template': 'error',
    '@stylistic/quote-props': ['error', 'consistent-as-needed'],
    '@stylistic/quotes': ['error', 'single', {avoidEscape: true}],
    'radix': 'error',
    '@stylistic/semi': ['error', 'always'],
    '@stylistic/space-in-parens': ['error', 'never'],
    '@stylistic/space-before-function-paren': ['error', {anonymous: 'never', named: 'never', asyncArrow: 'always'}],
    '@stylistic/spaced-comment': ['error', 'always', {markers: ['/']}],
    'use-isnan': 'error',
    'valid-typeof': 'off',
    'yoda': 'error',
};

// ── TypeScript-specific rules (applied on top of jsRules for .ts files) ──

const tsRules = {
    // Disable base rules that have TS-aware equivalents in @typescript-eslint/recommended
    'no-unused-expressions': 'off',
    'no-unused-vars': 'off',

    // @typescript-eslint/recommended (entry[1] = eslint-recommended overrides, entry[2] = TS rules)
    ...tseslint.configs.recommended[1].rules,
    ...tseslint.configs.recommended[2].rules,

    // Custom overrides
    '@typescript-eslint/adjacent-overload-signatures': 'error',
    '@typescript-eslint/array-type': ['error', {default: 'generic'}],
    '@typescript-eslint/ban-ts-comment': ['error', {
        'ts-expect-error': 'allow-with-description',
        'ts-ignore': false,
        'ts-nocheck': true,
        'ts-check': false,
        'minimumDescriptionLength': 10,
    }],
    '@typescript-eslint/consistent-type-assertions': 'error',
    '@typescript-eslint/consistent-type-definitions': 'error',
    '@typescript-eslint/explicit-member-accessibility': ['error', {
        accessibility: 'explicit',
        overrides: {constructors: 'off', accessors: 'off'},
    }],
    '@typescript-eslint/member-ordering': ['error', {
        default: [
            // Not by visibility: public signals are often derived from private ones
            'field',
            'public-constructor',
            'protected-constructor',
            'private-constructor',
            'public-method',
            'protected-method',
            'private-method',
        ],
    }],
    '@typescript-eslint/naming-convention': [
        'error',
        {
            selector: 'memberLike',
            format: ['camelCase', 'UPPER_CASE', 'PascalCase'],
            leadingUnderscore: 'allow',
            filter: {regex: '^[0-9]+$', match: false},
        },
        // e.g. host: {'(window:keydown)': …}
        {selector: 'objectLiteralProperty', modifiers: ['requiresQuotes'], format: null},
        {selector: 'typeLike', format: ['PascalCase']},
        {selector: 'interface', format: ['PascalCase'], custom: {regex: '^I[A-Z]', match: true}},
    ],
    '@typescript-eslint/no-empty-function': ['error', {allow: ['arrowFunctions', 'functions']}],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-floating-promises': 'warn',
    '@typescript-eslint/no-non-null-assertion': 'error',
    '@typescript-eslint/no-require-imports': 'off',
    '@typescript-eslint/no-shadow': 'error',
    '@typescript-eslint/no-unsafe-argument': 'warn',
    '@typescript-eslint/no-unsafe-assignment': 'warn',
    '@typescript-eslint/no-unsafe-call': 'off',
    '@typescript-eslint/no-unsafe-member-access': 'warn',
    '@typescript-eslint/no-unsafe-return': 'warn',
    '@typescript-eslint/no-unnecessary-type-assertion': 'off',
    '@typescript-eslint/no-unused-expressions': ['error', {allowShortCircuit: true}],
    '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
        destructuredArrayIgnorePattern: '^_',
    }],
    '@typescript-eslint/restrict-plus-operands': 'warn',
    '@typescript-eslint/restrict-template-expressions': 'warn',
    '@typescript-eslint/unified-signatures': 'error',
};

// ── Node-specific overrides ────────────────────────────────────────────────

const nodeRules = {
    'no-console': 'off',
    '@typescript-eslint/no-var-requires': 'off',
    'no-restricted-properties': ['error', {object: 'window', property: 'document'}],
    'no-restricted-globals': ['error', 'document'],
};

// ── Config array ──────────────────────────────────────────────────────────

module.exports = [

    // 1. Global ignores
    {
        ignores: [
            '.angular/**',
            '.idea/**',
            '.vscode/**',
            'dist/**',
            'node_modules/**',
            'coverage/**',
            'playwright-report/**',
            'test-results/**',
        ],
    },

    // Formatting rules, used in all blocks for JS and TS files
    {
        plugins: {'@stylistic': stylistic},
    },

    // 2. Angular TypeScript source files
    {
        files: ['src/**/*.ts'],
        plugins: {
            '@typescript-eslint': tseslint.plugin,
            '@angular-eslint': angular.tsPlugin,
        },
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {projectService: true},
            globals: {...globals.browser, ...globals.es2020},
        },
        rules: {
            ...jsRules,
            ...tsRules,
            // Angular files tend to have long decorator lines — ignore all for max-len
            '@stylistic/max-len': ['error', {ignorePattern: '^.*', ignoreUrls: true, code: 140}],
        },
    },

    // 3. Vitest spec files
    {
        files: ['src/**/*.spec.ts'],
        plugins: {vitest: vitestPlugin},
        languageOptions: {
            globals: {...vitestPlugin.environments.env.globals},
        },
        rules: {
            ...vitestPlugin.configs.recommended.rules,
            'vitest/require-top-level-describe': 'error',
            'vitest/no-duplicate-hooks': 'warn',
            'vitest/no-test-return-statement': 'error',
        },
    },

    // 4. Playwright tests and root TypeScript config files (everything outside src/)
    {
        files: ['**/*.ts'],
        ignores: ['src/**/*.ts'],
        plugins: {
            '@typescript-eslint': tseslint.plugin,
        },
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {projectService: true},
            globals: {...globals.node},
        },
        rules: {
            ...js.configs.recommended.rules,
            ...tseslint.configs.recommendedTypeChecked[1].rules,
            ...tseslint.configs.recommendedTypeChecked[2].rules,
            ...jsRules,
            ...tsRules,
            ...nodeRules,
            // A forgotten await silently skips a Playwright assertion
            '@typescript-eslint/no-floating-promises': 'error',
        },
    },

    // 5. Root JavaScript config files (eslint.config.js)
    {
        files: ['**/*.js'],
        ignores: ['src/**/*.js'],
        languageOptions: {
            ecmaVersion: 2020,
            globals: {...globals.node, ...globals.commonjs},
        },
        rules: {
            ...js.configs.recommended.rules,
            ...jsRules,
            ...nodeRules,
        },
    },

    // 6. Angular HTML templates
    {
        files: ['**/*.html'],
        plugins: {'@angular-eslint/template': angular.templatePlugin},
        languageOptions: {parser: angular.templateParser},
        rules: {
            ...Object.assign({}, ...angular.configs.templateRecommended.map(({rules}) => rules)),
            '@angular-eslint/template/banana-in-box': 'error',
            '@angular-eslint/template/conditional-complexity': 'error',
            '@angular-eslint/template/cyclomatic-complexity': 'warn',
            '@angular-eslint/template/eqeqeq': 'error',
            '@angular-eslint/template/no-any': 'error',
            '@angular-eslint/template/no-duplicate-attributes': 'error',
            '@angular-eslint/template/no-negated-async': 'error',
        },
    },

];
