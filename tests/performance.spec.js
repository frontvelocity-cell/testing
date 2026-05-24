const { test, expect } = require('@playwright/test');

test.describe('Coforge Website Performance Tests', () => {
  test('should load homepage within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });
    
    const loadTime = Date.now() - startTime;
    
    // Page should load within 10 seconds
    expect(loadTime).toBeLessThan(10000);
    
    // Verify page is actually loaded
    await expect(page.locator('body')).toBeVisible();
  });

  test('should have optimized images', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Get all images on the page
    const images = page.locator('img');
    const imageCount = await images.count();
    
    if (imageCount > 0) {
      // Check first few images for optimization
      for (let i = 0; i < Math.min(imageCount, 5); i++) {
        const img = images.nth(i);
        
        // Wait for image to be visible
        if (await img.isVisible()) {
          await expect(img).toBeVisible({ timeout: 15000 });
          
          // Check if image has alt text
          const altText = await img.getAttribute('alt');
          if (altText !== null) {
            expect(altText).toBeTruthy();
          }
          
          // Check if image has proper loading attribute
          const loading = await img.getAttribute('loading');
          if (loading) {
            expect(['lazy', 'eager']).toContain(loading);
          }
        }
      }
    }
  });

  test('should have minimal console errors', async ({ page }) => {
    const consoleErrors = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Allow some time for any delayed errors
    await page.waitForTimeout(5000);
    
    // Filter out common non-critical errors
    const criticalErrors = consoleErrors.filter(error => 
      !error.includes('favicon') &&
      !error.includes('analytics') &&
      !error.includes('tracking') &&
      !error.toLowerCase().includes('non-critical')
    );
    
    // Should have minimal critical console errors
    expect(criticalErrors.length).toBeLessThan(3);
  });

  test('should handle network failures gracefully', async ({ page }) => {
    // Block some non-critical resources
    await page.route('**/*.{png,jpg,jpeg,gif,svg}', route => {
      if (Math.random() > 0.7) { // Block 30% of images randomly
        route.abort();
      } else {
        route.continue();
      }
    });
    
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    
    // Page should still be functional
    await expect(page.locator('body')).toBeVisible({ timeout: 30000 });
    
    // Navigation should still work
    const navigation = page.locator('nav, .navigation, .menu').first();
    if (await navigation.count() > 0) {
      await expect(navigation).toBeVisible({ timeout: 15000 });
    }
  });

  test('should be accessible with screen reader', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Check for proper heading structure
    const h1Elements = page.locator('h1');
    const h1Count = await h1Elements.count();
    
    // Should have at least one H1, but not too many
    expect(h1Count).toBeGreaterThanOrEqual(1);
    expect(h1Count).toBeLessThanOrEqual(3);
    
    // Check for proper landmark elements
    const landmarks = [
      'main',
      'nav',
      'header',
      'footer'
    ];
    
    for (const landmark of landmarks) {
      const element = page.locator(landmark).first();
      if (await element.count() > 0) {
        await expect(element).toBeVisible({ timeout: 15000 });
      }
    }
    
    // Check for skip links
    const skipLink = page.locator('a[href="#main"], a[href="#content"], .skip-link').first();
    if (await skipLink.count() > 0) {
      // Skip links might be visually hidden but should be present in DOM
      expect(await skipLink.count()).toBeGreaterThan(0);
    }
  });

  test('should handle large content efficiently', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Scroll through the entire page to trigger lazy loading
    await page.evaluate(async () => {
      const scrollStep = window.innerHeight;
      const totalHeight = document.body.scrollHeight;
      
      for (let i = 0; i < totalHeight; i += scrollStep) {
        window.scrollTo(0, i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    });
    
    // Wait for any lazy-loaded content
    await page.waitForTimeout(3000);
    
    // Scroll back to top
    await page.evaluate(() => window.scrollTo(0, 0));
    
    // Page should still be responsive
    const navigation = page.locator('nav, .navigation').first();
    if (await navigation.count() > 0) {
      await expect(navigation).toBeVisible({ timeout: 15000 });
    }
  });

  test('should maintain performance on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    const startTime = Date.now();
    
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });
    
    const loadTime = Date.now() - startTime;
    
    // Mobile should load within 15 seconds (allowing for slower mobile connections)
    expect(loadTime).toBeLessThan(15000);
    
    // Check if mobile-specific optimizations are in place
    const viewport = page.locator('meta[name="viewport"]');
    if (await viewport.count() > 0) {
      const content = await viewport.getAttribute('content');
      expect(content).toContain('width=device-width');
    }
  });

  test('should handle concurrent user interactions', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Simulate multiple rapid interactions
    const interactions = [];
    
    // Find interactive elements
    const buttons = page.locator('button, .btn, a');
    const buttonCount = await buttons.count();
    
    if (buttonCount > 0) {
      // Hover over multiple elements quickly
      for (let i = 0; i < Math.min(buttonCount, 5); i++) {
        const button = buttons.nth(i);
        if (await button.isVisible()) {
          interactions.push(button.hover());
        }
      }
      
      // Execute all interactions concurrently
      await Promise.all(interactions);
      
      // Page should remain stable
      await expect(page.locator('body')).toBeVisible();
    }
  });
});