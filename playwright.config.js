const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',
    fullyParallel: false,
    workers: 1,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: 'http://127.0.0.1:5099',
        browserName: 'chromium',
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure'
    },
    webServer: {
        command: `"${process.env.DOTNET_EXE || 'dotnet'}" run --project EarthOnYourDay -c Release --no-build --urls http://127.0.0.1:5099`,
        url: 'http://127.0.0.1:5099',
        reuseExistingServer: !process.env.CI,
        timeout: 60000
    }
});
