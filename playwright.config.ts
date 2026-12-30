import {defineConfig, devices} from '@playwright/test';

const isCI: boolean = Boolean(process.env.CI);

export default defineConfig({
    testDir: 'e2e',
    fullyParallel: true,
    forbidOnly: isCI,
    retries: isCI ? 1 : 0,
    reporter: isCI ? [['github'], ['html', {open: 'never'}]] : 'list',
    use: {
        baseURL: 'http://localhost:4200',
        // Without animations dialogs are in their final state right away
        contextOptions: {reducedMotion: 'reduce'},
        trace: 'on-first-retry',
    },
    projects: [
        {name: 'chromium', use: {...devices['Desktop Chrome']}},
        {name: 'firefox', use: {...devices['Desktop Firefox']}},
        {name: 'mobile-chrome', use: {...devices['Pixel 7']}},
        {name: 'mobile-safari', use: {...devices['iPhone 15']}},
    ],
    webServer: [
        {
            command: 'npm start -- --configuration production',
            url: 'http://localhost:4200',
            reuseExistingServer: !isCI,
            timeout: 120_000,
        },
        {
            // Only for offline.spec.ts
            command: 'npm run build && node e2e/build-server.ts',
            url: 'http://localhost:4201/angular-sudoku/',
            timeout: 120_000,
        },
    ],
});
