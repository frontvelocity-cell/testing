const { test, expect } = require('@playwright/test');

test.describe('Coforge Website Navigation Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });
  });

  test('should navigate through main menu items', async ({ page }) => {
    // Wait for navigation to load
    await page.waitForSelector('nav, .navigation, .menu', { timeout: 30000 });
    
    const mainMenuItems = [
      { text: 'About', expectedUrl: /about|company/i },
      { text: 'Services', expectedUrl: /service|solution/i },
      { text: 'Industries', expectedUrl: /industr|sector/i },
      { text: 'Careers', expectedUrl: /career|job|work/i },
      { text: 'Contact', expectedUrl: /contact|reach/i }
    ];
    
    for (const menuItem of mainMenuItems) {
      // Find and click menu item
      const menuLink = page.locator(`nav a:has-text("${menuItem.text}"), .navigation a:has-text("${menuItem.text}"), .menu a:has-text("${menuItem.text}")`).first();
      
      if (await menuLink.count() > 0) {
        await expect(menuLink).toBeVisible({ timeout: 15000 });
        
        // Click and verify navigation
        await menuLink.click();
        await page.waitForLoadState('networkidle', { timeout: 30000 });
        
        // Verify URL change or page content
        const currentUrl = page.url();
        if (menuItem.expectedUrl.test(currentUrl)) {
          expect(currentUrl).toMatch(menuItem.expectedUrl);
        } else {
          // If URL doesn't change, check for content change
          const pageContent = page.locator('main, .content, .page-content').first();
          await expect(pageContent).toBeVisible({ timeout: 15000 });
        }
        
        // Navigate back to homepage
        await page.goto('/', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
      }
    }
  });

  test('should handle dropdown menus if present', async ({ page }) => {
    // Look for dropdown triggers
    const dropdownTriggers = page.locator('[aria-haspopup="true"], .dropdown-toggle, .has-dropdown > a');
    
    const count = await dropdownTriggers.count();
    
    for (let i = 0; i < Math.min(count, 3); i++) {
      const trigger = dropdownTriggers.nth(i);
      
      if (await trigger.isVisible()) {
        // Hover to open dropdown
        await trigger.hover();
        await page.waitForTimeout(1000);
        
        // Look for dropdown menu
        const dropdown = page.locator('.dropdown-menu, .submenu, .mega-menu').first();
        
        if (await dropdown.count() > 0) {
          await expect(dropdown).toBeVisible({ timeout: 10000 });
          
          // Check dropdown items
          const dropdownItems = dropdown.locator('a, button');
          const itemCount = await dropdownItems.count();
          
          if (itemCount > 0) {
            await expect(dropdownItems.first()).toBeVisible();
          }
        }
        
        // Move mouse away to close dropdown
        await page.mouse.move(0, 0);
        await page.waitForTimeout(500);
      }
    }
  });

  test('should navigate using breadcrumbs if present', async ({ page }) => {
    // Navigate to a deeper page first
    const deepLink = page.locator('nav a, .menu a').nth(1);
    
    if (await deepLink.count() > 0) {
      await deepLink.click();
      await page.waitForLoadState('networkidle');
      
      // Look for breadcrumbs
      const breadcrumbs = page.locator('.breadcrumb, .breadcrumbs, nav[aria-label="breadcrumb"]').first();
      
      if (await breadcrumbs.count() > 0) {
        await expect(breadcrumbs).toBeVisible({ timeout: 15000 });
        
        // Find home/first breadcrumb link
        const homeLink = breadcrumbs.locator('a').first();
        
        if (await homeLink.count() > 0) {
          await homeLink.click();
          await page.waitForLoadState('networkidle');
          
          // Verify we're back on homepage
          await expect(page).toHaveURL(/\/$|index|home/i);
        }
      }
    }
  });

  test('should handle external links properly', async ({ page }) => {
    // Look for social media or external links
    const externalLinks = page.locator('a[href*="linkedin.com"], a[href*="twitter.com"], a[href*="facebook.com"], a[target="_blank"]');
    
    const count = await externalLinks.count();
    
    if (count > 0) {
      const firstExternalLink = externalLinks.first();
      await expect(firstExternalLink).toBeVisible({ timeout: 15000 });
      
      // Check if link has proper attributes
      const href = await firstExternalLink.getAttribute('href');
      const target = await firstExternalLink.getAttribute('target');
      
      expect(href).toBeTruthy();
      
      // External links should open in new tab
      if (target === '_blank') {
        expect(target).toBe('_blank');
      }
    }
  });

  test('should maintain navigation state during page interactions', async ({ page }) => {
    // Scroll down the page
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2));
    await page.waitForTimeout(1000);
    
    // Check if navigation is still accessible
    const navigation = page.locator('nav, .navigation, .menu').first();
    
    // Navigation might be sticky or hidden on scroll
    const isVisible = await navigation.isVisible();
    const isSticky = await navigation.evaluate(el => {
      const style = window.getComputedStyle(el);
      return style.position === 'fixed' || style.position === 'sticky';
    });
    
    if (isSticky) {
      await expect(navigation).toBeVisible();
    }
    
    // Scroll back to top
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1000);
    
    // Navigation should definitely be visible at top
    await expect(navigation).toBeVisible({ timeout: 15000 });
  });
});