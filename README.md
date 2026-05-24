# Coforge Website Automation Tests

This project contains comprehensive Playwright automation tests for the Coforge website (https://www.coforge.com/).

## Project Structure

```
├── package.json              # Project dependencies and scripts
├── playwright.config.js      # Playwright configuration
├── tests/                    # Test files
│   ├── homepage.spec.js      # Homepage functionality tests
│   ├── navigation.spec.js    # Navigation and menu tests
│   ├── contact.spec.js       # Contact page tests
│   └── performance.spec.js   # Performance and accessibility tests
└── README.md                # This file
```

## Features

- **Comprehensive Test Coverage**: Tests for homepage, navigation, contact functionality, and performance
- **Cross-Browser Testing**: Supports Chrome, Firefox, Safari, and mobile browsers
- **Best Practices Implementation**:
  - Element visibility checks
  - Increased timeouts for reliable execution
  - Robust selector strategies
  - Proper wait conditions
- **Performance Testing**: Load time validation and resource optimization checks
- **Accessibility Testing**: Screen reader compatibility and WCAG compliance checks
- **Mobile Responsiveness**: Mobile-specific test scenarios

## Prerequisites

- Node.js (version 14 or higher)
- npm or yarn package manager

## Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```
3. Install Playwright browsers:
   ```bash
   npm run install:browsers
   ```

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests in Headed Mode (with browser UI)
```bash
npm run test:headed
```

### Run Tests in Debug Mode
```bash
npm run test:debug
```

### Run Tests with UI Mode
```bash
npm run test:ui
```

### Run Specific Test File
```bash
npx playwright test tests/homepage.spec.js
```

### Run Tests on Specific Browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## Test Reports

After running tests, view the HTML report:
```bash
npm run report
```

Reports are generated in multiple formats:
- HTML report (interactive)
- JSON report (`test-results/results.json`)
- JUnit XML report (`test-results/results.xml`)

## Test Configuration

The `playwright.config.js` file includes:

- **Base URL**: `https://www.coforge.com`
- **Timeouts**: 
  - Action timeout: 30 seconds
  - Navigation timeout: 60 seconds
- **Retry Strategy**: 2 retries on CI, 0 locally
- **Screenshots**: Captured on failure
- **Video Recording**: Retained on failure
- **Trace Collection**: Enabled on first retry

## Test Files Description

### homepage.spec.js
- Homepage loading and basic functionality
- Logo and navigation visibility
- Hero section content verification
- Search functionality (if present)
- Footer content validation
- Mobile responsiveness

### navigation.spec.js
- Main menu navigation testing
- Dropdown menu functionality
- Breadcrumb navigation
- External link handling
- Navigation state maintenance

### contact.spec.js
- Contact page accessibility
- Contact form functionality
- Form validation testing
- Contact information display
- Office locations and maps
- Multiple contact methods

### performance.spec.js
- Page load time validation
- Image optimization checks
- Console error monitoring
- Network failure handling
- Accessibility compliance
- Mobile performance
- Concurrent user interactions

## Best Practices Implemented

### Element Visibility
- All interactions wait for element visibility
- Proper timeout configurations
- Graceful handling of missing elements

### Increased Timeouts
- Extended timeouts for network operations
- Page load timeouts up to 60 seconds
- Element interaction timeouts up to 30 seconds

### Robust Selectors
- Multiple selector strategies for resilience
- Fallback selectors for similar elements
- Text-based selectors where appropriate
- Attribute-based selectors for stability

### Proper Waits
- `waitForLoadState('networkidle')` for complete page loading
- `waitForSelector()` for dynamic content
- Custom wait conditions for specific scenarios
- Timeout handling for unreliable elements

## Customization

### Adding New Tests
1. Create a new `.spec.js` file in the `tests/` directory
2. Follow the existing test structure
3. Import required modules: `const { test, expect } = require('@playwright/test');`
4. Use descriptive test names and organize with `test.describe()`

### Modifying Selectors
If the website structure changes, update selectors in the test files:
- Use multiple fallback selectors
- Prefer stable attributes over CSS classes
- Use text content for navigation elements

### Environment Configuration
Modify `playwright.config.js` for:
- Different base URLs
- Additional browsers
- Custom timeout values
- Reporter configurations

## Troubleshooting

### Common Issues

1. **Tests failing due to timeouts**
   - Increase timeout values in config
   - Check network connectivity
   - Verify website availability

2. **Element not found errors**
   - Update selectors based on current website structure
   - Add fallback selectors
   - Increase wait times for dynamic content

3. **Browser installation issues**
   - Run `npm run install:browsers` manually
   - Check system requirements
   - Clear npm cache if needed

### Debug Mode
Use debug mode to step through tests:
```bash
npm run test:debug
```

### Headed Mode
Run tests with visible browser for debugging:
```bash
npm run test:headed
```

## Contributing

1. Follow existing code patterns
2. Add appropriate comments
3. Update README for new features
4. Ensure tests pass before committing
5. Use meaningful commit messages

## License

MIT License - feel free to use and modify as needed.

## Support

For issues or questions:
1. Check Playwright documentation: https://playwright.dev/
2. Review test output and error messages
3. Use debug mode for detailed investigation
4. Check browser console for additional errors