const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:1313',
  },
  webServer: {
    command: 'hugo server --disableFastRender',
    url: 'http://localhost:1313',
    reuseExistingServer: false,
    timeout: 30000,
  },
});
