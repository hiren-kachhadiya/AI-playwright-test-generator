const { test, expect } = require('@playwright/test');

// AI-Generated Data-Driven Test
// Generated from session: AI Recording 11:43:54 AM
// Total scenarios: 11
// Generated: 10/29/2025, 11:44:42 AM

test.setTimeout(0); // No timeout

// Test scenarios data (AI-generated)
const scenarios = [
  {
    "testCaseName": "Email is blank",
    "description": "Test that blank email field shows error",
    "inputData": {
      "email": "",
      "password": "Hiren@test"
    },
    "shouldSucceed": false,
    "expectedError": "Email is required",
    "validationType": "negative"
  },
  {
    "testCaseName": "Password is blank",
    "description": "Test that blank password field shows error",
    "inputData": {
      "email": "hirenkachhadiya108@gmail.com",
      "password": ""
    },
    "shouldSucceed": false,
    "expectedError": "Password is required",
    "validationType": "negative"
  },
  {
    "testCaseName": "Invalid email format",
    "description": "Test that invalid email format shows error",
    "inputData": {
      "email": "hirenkachhadiya108.com",
      "password": "Hiren@test"
    },
    "shouldSucceed": false,
    "expectedError": "Invalid email format",
    "validationType": "negative"
  },
  {
    "testCaseName": "Email with spaces",
    "description": "Test that email with spaces shows error",
    "inputData": {
      "email": "h i r e n k a c h h a d i y a 1 0 8 @ g m a i l . c o m",
      "password": "Hiren@test"
    },
    "shouldSucceed": false,
    "expectedError": "Email cannot contain spaces",
    "validationType": "negative"
  },
  {
    "testCaseName": "Password with spaces",
    "description": "Test that password with spaces shows error",
    "inputData": {
      "email": "hirenkachhadiya108@gmail.com",
      "password": "Hiren @ test"
    },
    "shouldSucceed": false,
    "expectedError": "Password cannot contain spaces",
    "validationType": "negative"
  },
  {
    "testCaseName": "Valid registration",
    "description": "Test successful registration with valid data",
    "inputData": {
      "email": "hirenkachhadiya108@gmail.com",
      "password": "Hiren@test"
    },
    "shouldSucceed": true,
    "expectedSuccess": "Registration successful",
    "validationType": "positive"
  },
  {
    "testCaseName": "Email with special characters",
    "description": "Test successful registration with special characters in email",
    "inputData": {
      "email": "hiren.kachhadiya+test@gmail.com",
      "password": "Hiren@test"
    },
    "shouldSucceed": true,
    "expectedSuccess": "Registration successful",
    "validationType": "positive"
  },
  {
    "testCaseName": "Password with special characters",
    "description": "Test successful registration with special characters in password",
    "inputData": {
      "email": "hirenkachhadiya108@gmail.com",
      "password": "Hiren@#test123"
    },
    "shouldSucceed": true,
    "expectedSuccess": "Registration successful",
    "validationType": "positive"
  },
  {
    "testCaseName": "Email maximum length",
    "description": "Test email field with maximum length",
    "inputData": {
      "email": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa@example.com",
      "password": "Hiren@test"
    },
    "shouldSucceed": true,
    "expectedSuccess": "Registration successful",
    "validationType": "edge-case"
  },
  {
    "testCaseName": "Password maximum length",
    "description": "Test password field with maximum length",
    "inputData": {
      "email": "hirenkachhadiya108@gmail.com",
      "password": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    },
    "shouldSucceed": true,
    "expectedSuccess": "Registration successful",
    "validationType": "edge-case"
  },
  {
    "testCaseName": "Email with invalid domain",
    "description": "Test that email with invalid domain shows error",
    "inputData": {
      "email": "hirenkachhadiya108@com",
      "password": "Hiren@test"
    },
    "shouldSucceed": false,
    "expectedError": "Invalid email domain",
    "validationType": "negative"
  }
];

// Data-driven test execution
scenarios.forEach((scenario, index) => {
  test(`${index + 1}. ${scenario.testCaseName}`, async ({ page }) => {
    console.log('\n🧪 Test Scenario:', scenario.testCaseName);
    console.log('📝 Description:', scenario.description);
    console.log('🎯 Expected:', scenario.shouldSucceed ? 'Success' : 'Error');
    
    page.setDefaultTimeout(0);
    await page.setViewportSize({ width: 1366, height: 768 });
    
    // Navigate to form
    await page.goto('https://dev.shiplo.com/login', { waitUntil: 'domcontentloaded' });
    console.log('✅ Page loaded');
    
    // Fill form with test data
    // Fill email - try multiple selectors
    try {
      if (scenario.inputData.email !== undefined) {
        const emailSelectors = ["input[name=\"email\"]","input[type=\"email\"]","input[placeholder*=\"email\" i]","input[id*=\"email\" i]","#email","input:not([type=\"password\"]):not([type=\"submit\"]):not([type=\"hidden\"])"];
        
        let emailFilled = false;
        for (const selector of emailSelectors) {
          try {
            await page.waitForSelector(selector, { timeout: 2000, state: 'visible' });
            await page.fill(selector, String(scenario.inputData.email));
            console.log('✅ Filled email:', scenario.inputData.email, 'using', selector);
            emailFilled = true;
            break;
          } catch (e) {
            // Try next selector
          }
        }
        
        if (!emailFilled) {
          console.log('⚠️ Could not fill email - no selector worked');
        }
      }
    } catch (error) {
      console.log('⚠️ Could not fill email:', error.message);
    }
    
    // Fill password - try multiple selectors
    try {
      if (scenario.inputData.password !== undefined) {
        const passwordSelectors = ["input[name=\"password\"]","input[type=\"password\"]","input[placeholder*=\"password\" i]","input[id*=\"password\" i]","#password"];
        
        let passwordFilled = false;
        for (const selector of passwordSelectors) {
          try {
            await page.waitForSelector(selector, { timeout: 2000, state: 'visible' });
            await page.fill(selector, String(scenario.inputData.password));
            console.log('✅ Filled password:', scenario.inputData.password, 'using', selector);
            passwordFilled = true;
            break;
          } catch (e) {
            // Try next selector
          }
        }
        
        if (!passwordFilled) {
          console.log('⚠️ Could not fill password - no selector worked');
        }
      }
    } catch (error) {
      console.log('⚠️ Could not fill password:', error.message);
    }
    
    // Submit form
    try {
      const submitButton = await page.locator('button[type="submit"], input[type="submit"], button:has-text("Submit"), button:has-text("Register"), button:has-text("Sign Up")').first();
      await submitButton.click();
      console.log('✅ Form submitted');
    } catch (error) {
      console.log('❌ Submit failed:', error.message);
    }
    
    // Wait for response
    await page.waitForTimeout(2000);
    
    // ═══════════════════════════════════════════════════════════
    // 🔍 VERIFY EXPECTED OUTCOME (AI-Generated)
    // ═══════════════════════════════════════════════════════════
    
    if (scenario.shouldSucceed === false) {
      // NEGATIVE TEST: Should show error
      console.log('🔍 Verifying error message appears...');
      
      try {
        const errorSelectors = [
          '.error', '.error-message', '[class*="error"]',
          '.alert-danger', '.validation-error',
          '[role="alert"]', '.form-error'
        ];
        
        let errorFound = false;
        let errorMessage = '';
        
        for (const selector of errorSelectors) {
          try {
            const element = await page.locator(selector).first();
            if (await element.isVisible()) {
              errorMessage = await element.textContent();
              if (errorMessage && errorMessage.trim().length > 0) {
                errorFound = true;
                break;
              }
            }
          } catch (e) {
            // Continue to next selector
          }
        }
        
        if (errorFound) {
          console.log('✅ PASS: Error message shown:', errorMessage);
          console.log('   Expected:', scenario.expectedError || 'Any error');
        } else {
          console.log('❌ FAIL: No error message found');
          console.log('   Expected error:', scenario.expectedError);
          throw new Error(`Expected error but none found: ${scenario.expectedError}`);
        }
      } catch (error) {
        console.log('❌ Error verification failed:', error.message);
        throw error;
      }
      
    } else {
      // POSITIVE TEST: Should succeed
      console.log('🔍 Verifying success...');
      
      try {
        const successSelectors = [
          '.success', '.success-message', '[class*="success"]',
          '.alert-success', '.confirmation',
          '[class*="confirm"]'
        ];
        
        let successFound = false;
        let successMessage = '';
        
        // Check for success message
        for (const selector of successSelectors) {
          try {
            const element = await page.locator(selector).first();
            if (await element.isVisible()) {
              successMessage = await element.textContent();
              if (successMessage && successMessage.trim().length > 0) {
                successFound = true;
                break;
              }
            }
          } catch (e) {
            // Continue to next selector
          }
        }
        
        // Check for URL change (redirect)
        const currentUrl = page.url();
        const urlChanged = !currentUrl.includes(new URL('https://dev.shiplo.com/login').pathname);
        
        // Check for error messages (should not exist)
        const errorExists = await page.locator('.error, .error-message, [class*="error"]').count() > 0;
        
        if (successFound || (urlChanged && !errorExists)) {
          console.log('✅ PASS: Registration successful');
          if (successMessage) console.log('   Success message:', successMessage);
          if (urlChanged) console.log('   URL changed to:', currentUrl);
        } else if (errorExists) {
          const errorMsg = await page.locator('.error, .error-message').first().textContent();
          console.log('❌ FAIL: Error found but success expected');
          console.log('   Error message:', errorMsg);
          throw new Error(`Expected success but got error: ${errorMsg}`);
        } else {
          console.log('❌ FAIL: No success indicators found');
          throw new Error('Expected success but no success indicators found');
        }
      } catch (error) {
        console.log('❌ Success verification failed:', error.message);
        throw error;
      }
    }
    
    // Take screenshot
    try {
      await page.screenshot({ 
        path: `test-results/${scenario.testCaseName.replace(/[^a-zA-Z0-9]/g, '_')}.png`,
        fullPage: false
      });
    } catch (e) {
      // Screenshot failed, continue
    }
    
    console.log('═══════════════════════════════════════════════════════════\n');
  });
});
