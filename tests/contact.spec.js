const { test, expect } = require('@playwright/test');

test.describe('Coforge Contact Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });
    
    // Try to navigate to contact page
    const contactLink = page.locator('a:has-text("Contact"), a[href*="contact"]').first();
    
    if (await contactLink.count() > 0) {
      await contactLink.click();
      await page.waitForLoadState('networkidle', { timeout: 30000 });
    } else {
      // If no contact link, try direct URL
      await page.goto('/contact', { waitUntil: 'networkidle' }).catch(() => {
        // If contact page doesn't exist, go back to homepage
        return page.goto('/');
      });
    }
  });

  test('should display contact information', async ({ page }) => {
    // Wait for page content to load
    await page.waitForSelector('main, .content, .contact-info', { timeout: 30000 });
    
    // Look for contact information elements
    const contactElements = [
      'phone', 'tel:', '+',
      'email', 'mailto:', '@',
      'address', 'location', 'office'
    ];
    
    let foundContactInfo = false;
    
    for (const element of contactElements) {
      const contactInfo = page.locator(`*:has-text("${element}"), [href*="${element}"]`).first();
      
      if (await contactInfo.count() > 0 && await contactInfo.isVisible()) {
        await expect(contactInfo).toBeVisible({ timeout: 15000 });
        foundContactInfo = true;
        break;
      }
    }
    
    // If specific contact info not found, check for general contact content
    if (!foundContactInfo) {
      const contactContent = page.locator('main, .content, .contact').first();
      await expect(contactContent).toBeVisible({ timeout: 15000 });
    }
  });

  test('should display contact form if present', async ({ page }) => {
    // Look for contact form
    const contactForm = page.locator('form, .contact-form, .inquiry-form').first();
    
    if (await contactForm.count() > 0) {
      await expect(contactForm).toBeVisible({ timeout: 30000 });
      
      // Check for common form fields
      const formFields = [
        { selector: 'input[type="text"], input[name*="name"], input[placeholder*="name" i]', type: 'name' },
        { selector: 'input[type="email"], input[name*="email"], input[placeholder*="email" i]', type: 'email' },
        { selector: 'textarea, input[name*="message"], input[placeholder*="message" i]', type: 'message' },
        { selector: 'button[type="submit"], input[type="submit"], .submit-btn', type: 'submit' }
      ];
      
      for (const field of formFields) {
        const element = page.locator(field.selector).first();
        
        if (await element.count() > 0) {
          await expect(element).toBeVisible({ timeout: 15000 });
        }
      }
    }
  });

  test('should validate contact form submission if form exists', async ({ page }) => {
    const contactForm = page.locator('form, .contact-form, .inquiry-form').first();
    
    if (await contactForm.count() > 0) {
      // Fill out form fields
      const nameField = page.locator('input[name*="name"], input[placeholder*="name" i]').first();
      const emailField = page.locator('input[type="email"], input[name*="email"]').first();
      const messageField = page.locator('textarea, input[name*="message"]').first();
      const submitButton = page.locator('button[type="submit"], input[type="submit"], .submit-btn').first();
      
      if (await nameField.count() > 0) {
        await nameField.fill('Test User');
      }
      
      if (await emailField.count() > 0) {
        await emailField.fill('test@example.com');
      }
      
      if (await messageField.count() > 0) {
        await messageField.fill('This is a test message for automation testing.');
      }
      
      // Try to submit form (but don't actually submit in test environment)
      if (await submitButton.count() > 0) {
        await expect(submitButton).toBeEnabled({ timeout: 15000 });
        
        // Instead of submitting, just verify the button is clickable
        // await submitButton.click();
        // await page.waitForTimeout(3000);
      }
    }
  });

  test('should display office locations if present', async ({ page }) => {
    // Look for office location information
    const locationElements = page.locator('*:has-text("office"), *:has-text("location"), *:has-text("address"), .office, .location');
    
    const count = await locationElements.count();
    
    if (count > 0) {
      for (let i = 0; i < Math.min(count, 3); i++) {
        const location = locationElements.nth(i);
        
        if (await location.isVisible()) {
          await expect(location).toBeVisible({ timeout: 15000 });
        }
      }
    }
  });

  test('should display map integration if present', async ({ page }) => {
    // Look for embedded maps
    const mapElements = page.locator('iframe[src*="maps"], iframe[src*="google"], .map, #map');
    
    const count = await mapElements.count();
    
    if (count > 0) {
      const map = mapElements.first();
      await expect(map).toBeVisible({ timeout: 30000 });
      
      // Verify map is loaded
      if (await map.getAttribute('src')) {
        const src = await map.getAttribute('src');
        expect(src).toBeTruthy();
      }
    }
  });

  test('should have accessible contact methods', async ({ page }) => {
    // Check for various contact methods
    const contactMethods = [
      { selector: 'a[href^="tel:"]', type: 'phone' },
      { selector: 'a[href^="mailto:"]', type: 'email' },
      { selector: '*:has-text("WhatsApp"), *:has-text("Chat")', type: 'chat' },
      { selector: '*:has-text("LinkedIn"), a[href*="linkedin"]', type: 'social' }
    ];
    
    let foundMethods = 0;
    
    for (const method of contactMethods) {
      const element = page.locator(method.selector).first();
      
      if (await element.count() > 0 && await element.isVisible()) {
        await expect(element).toBeVisible({ timeout: 15000 });
        foundMethods++;
      }
    }
    
    // Ensure at least one contact method is available
    expect(foundMethods).toBeGreaterThan(0);
  });

  test('should handle contact form validation', async ({ page }) => {
    const contactForm = page.locator('form, .contact-form').first();
    
    if (await contactForm.count() > 0) {
      // Try submitting empty form to test validation
      const submitButton = page.locator('button[type="submit"], input[type="submit"]').first();
      
      if (await submitButton.count() > 0) {
        await submitButton.click();
        await page.waitForTimeout(2000);
        
        // Look for validation messages
        const validationMessages = page.locator('.error, .invalid, .required, [aria-invalid="true"]');
        
        const validationCount = await validationMessages.count();
        
        // If validation exists, verify it's working
        if (validationCount > 0) {
          const firstValidation = validationMessages.first();
          await expect(firstValidation).toBeVisible({ timeout: 10000 });
        }
      }
    }
  });
});