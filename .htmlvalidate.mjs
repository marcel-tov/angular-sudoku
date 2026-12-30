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
        // <grid> is the selector of GridComponent
        'element-name': ['error', {whitelist: ['grid']}],
        // `align` on mat-dialog-actions is an input of Angular Material, not the HTML attribute
        'no-deprecated-attr': 'off',
    },
});
