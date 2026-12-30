import {defineConfig} from 'html-validate';

export default defineConfig({
    root: true,
    extends: ['html-validate:recommended'],
    plugins: ['html-validate-angular'],
    transform: {
        '^.*/src/app/.*\\.html$': 'html-validate-angular:html',
    },
    rules: {
        // Angular bindings are case-sensitive, e.g. [isSelected]
        'attr-case': 'off',
        'doctype-style': ['error', {style: 'lowercase'}],
        // `align` on mat-dialog-actions is an input of Angular Material, not the HTML attribute
        'no-deprecated-attr': 'off',
    },
});
