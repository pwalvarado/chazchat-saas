import { chromium, type FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  // Setup global test environment
  console.log('Setting up global test environment...');

  // You can add global setup logic here, such as:
  // - Setting up test database
  // - Creating test users
  // - Configuring external services
  // - Setting up mock servers

  // Example: Launch a browser to check if the app is running
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    await page.goto(config.webServer?.url || 'http://localhost:3000');
    await page.waitForLoadState('networkidle');
    console.log('✅ App is running and accessible');
  } catch (error) {
    console.error('❌ App is not accessible:', error);
    throw error;
  } finally {
    await browser.close();
  }

  console.log('Global setup completed');
}

export default globalSetup;
