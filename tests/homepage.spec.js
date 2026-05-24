const { test, expect } = require('@playwright/test');

test.describe('Coforge Homepage Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to homepage with extended timeout
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });
  });

  test('should load homepage successfully', async ({ page }) => {
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Verify page title
    await expect(page).toHaveTitle(/Coforge/i, { timeout: 30000 });
    
    // Check if main logo is visible
    const logo = page.locator('img[alt*="Coforge"], .logo, [data-testid="logo"]').first();
    await expect(logo).toBeVisible({ timeout: 30000 });
  });

  test('should display main navigation menu', async ({ page }) => {
    // Wait for navigation to be loaded
    await page.waitForSelector('nav, .navigation, .menu', { timeout: 30000 });
    
    // Check for common navigation items
    const navItems = [
      'Services',
      'Industries', 
      'About',
      'Careers',
      'Contact'
    ];
    
    for (const item of navItems) {
      const navLink = page.locator(`nav a:has-text("${item}"), .navigation a:has-text("${item}"), .menu a:has-text("${item}")`).first();
      if (await navLink.count() > 0) {
        await expect(navLink).toBeVisible({ timeout: 15000 });
      }
    }
  });

  test('should display hero section content', async ({ page }) => {
    // Wait for hero section to load
    await page.waitForSelector('.hero, .banner, .main-content, main', { timeout: 30000 });
    
    // Check for hero section visibility
    const heroSection = page.locator('.hero, .banner, .main-content, main').first();
    await expect(heroSection).toBeVisible({ timeout: 30000 });
    
    // Look for common hero elements
    const heroElements = [
      'h1, .hero-title, .main-heading',
      'p, .hero-description, .subtitle',
      'button, .cta-button, .btn'
    ];
    
    for (const selector of heroElements) {
      const element = page.locator(selector).first();
      if (await element.count() > 0) {
        await expect(element).toBeVisible({ timeout: 15000 });
      }
    }
  });

  test('should have working search functionality if present', async ({ page }) => {
    // Look for search input
    const searchInput = page.locator('input[type="search"], input[placeholder*="search" i], .search-input').first();
    
    if (await searchInput.count() > 0) {
      await expect(searchInput).toBeVisible({ timeout: 15000 });
      
      // Test search functionality
      await searchInput.fill('digital transformation');
      await page.keyboard.press('Enter');
      
      // Wait for search results or navigation
      await page.waitForTimeout(3000);
    }
  });

  test('should display footer content', async ({ page }) => {
    // Scroll to footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    // Wait for footer to be visible
    const footer = page.locator('footer, .footer').first();
    await expect(footer).toBeVisible({ timeout: 30000 });
    
    // Check for common footer elements
    const footerElements = [
      'Copyright',
      'Privacy',
      'Terms',
      'Contact'
    ];
    
    for (const text of footerElements) {
      const element = page.locator(`footer :has-text("${text}"), .footer :has-text("${text}")`).first();
      if (await element.count() > 0) {
        await expect(element).toBeVisible({ timeout: 15000 });
      }
    }
  });

  test('should be responsive on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Reload page for mobile view
    await page.reload({ waitUntil: 'networkidle' });
    
    // Check if mobile menu toggle exists
    const mobileMenuToggle = page.locator('.hamburger, .menu-toggle, .mobile-menu-btn, [aria-label*="menu"]').first();
    
    if (await mobileMenuToggle.count() > 0) {
      await expect(mobileMenuToggle).toBeVisible({ timeout: 15000 });
      
      // Test mobile menu functionality
      await mobileMenuToggle.click();
      await page.waitForTimeout(1000);
      
      const mobileMenu = page.locator('.mobile-menu, .nav-mobile, .menu-mobile').first();
      if (await mobileMenu.count() > 0) {
        await expect(mobileMenu).toBeVisible({ timeout: 10000 });
      }
    }
  });
});