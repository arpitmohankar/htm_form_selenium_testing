// test.js - Selenium WebDriver Automation for Registration Form
const { Builder, By, Key, until } = require('selenium-webdriver');
const fs = require('fs');

//test data
const testData = {
    valid: {
        firstName: 'Arpit',
        lastName: 'Mohankar',
        email: 'arpittest@gmail.com',
        phone: '9922529308',
        age: '23',
        gender: 'male',
        address: 'Nagpur, Maharashtra',
        country: 'india',
        state: 'maharashtra',
        city: 'nagpur',
        password: 'Test@123456',
        confirmPassword: 'Test@123456'
    },
    invalid: {
        email: 'test@tempmail.com',
        phone: '1234',
        password: 'weak'
    }
};

async function runTests() {
    // Initialize driver
    let driver = await new Builder().forBrowser('chrome').build();
    
    try {
        console.log('🚀 Starting Automation Tests...\n');
        
        // Test Flow A - Negative Scenario
        await testNegativeScenario(driver);
        
        // Wait before next test
        await driver.sleep(2000);
        
        // Test Flow B - Positive Scenario  
        await testPositiveScenario(driver);
        
        // Wait before next test
        await driver.sleep(2000);
        
        // Test Flow C - Form Logic Validation
        await testFormLogic(driver);
        
        console.log('\n✅ All tests completed successfully!');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    } finally {
        // Wait before closing
        await driver.sleep(5000);
        await driver.quit();
    }
}

// Test Flow A - Negative Scenario (Missing Last Name)
async function testNegativeScenario(driver) {
    console.log('📝 Test Flow A - Negative Scenario (Missing Required Field)');
    
    // Navigate to form
    await driver.get('file:///' + __dirname + '/registration.html');
    
    // Print page info
    const title = await driver.getTitle();
    const url = await driver.getCurrentUrl();
    console.log('  Page Title:', title);
    console.log('  Page URL:', url);
    
    // Fill form but skip last name
    await driver.findElement(By.id('firstName')).sendKeys(testData.valid.firstName);
    // Intentionally skip lastName
    await driver.findElement(By.id('email')).sendKeys(testData.valid.email);
    await driver.findElement(By.id('phone')).sendKeys(testData.valid.phone);
    
    // Select gender
    await driver.findElement(By.css('input[name="gender"][value="male"]')).click();
    
    // Select country, state, city
    await driver.findElement(By.id('country')).sendKeys('india');
    await driver.sleep(500);
    await driver.findElement(By.id('state')).sendKeys('maharashtra');
    await driver.sleep(500);
    await driver.findElement(By.id('city')).sendKeys('nagpur');
    
    // Fill passwords
    await driver.findElement(By.id('password')).sendKeys(testData.valid.password);
    await driver.findElement(By.id('confirmPassword')).sendKeys(testData.valid.password);
    
    // Check terms
    await driver.findElement(By.id('terms')).click();
    
    // Try to submit (should fail)
    const submitBtn = await driver.findElement(By.id('submitBtn'));
    const isDisabled = await submitBtn.getAttribute('disabled');
    
    if (isDisabled) {
        console.log('  ✅ Submit button correctly disabled when last name missing');
    }
    
    // Take screenshot
    const screenshot1 = await driver.takeScreenshot();
    fs.writeFileSync('error-state.png', screenshot1, 'base64');
    console.log('  📸 Screenshot saved: error-state.png\n');
}

// Test Flow B - Positive Scenario (All Valid)
async function testPositiveScenario(driver) {
    console.log('📝 Test Flow B - Positive Scenario (All Fields Valid)');
    
    // Refresh page
    await driver.navigate().refresh();
    await driver.sleep(1000);
    
    // Fill all fields correctly
    await driver.findElement(By.id('firstName')).sendKeys(testData.valid.firstName);
    await driver.findElement(By.id('lastName')).sendKeys(testData.valid.lastName);
    await driver.findElement(By.id('email')).sendKeys(testData.valid.email);
    await driver.findElement(By.id('phone')).sendKeys(testData.valid.phone);
    await driver.findElement(By.id('age')).sendKeys(testData.valid.age);
    
    // Select gender
    await driver.findElement(By.css('input[name="gender"][value="male"]')).click();
    
    // Fill address
    await driver.findElement(By.id('address')).sendKeys(testData.valid.address);
    
    // Select country, state, city with waits
    const countrySelect = await driver.findElement(By.id('country'));
    await countrySelect.sendKeys('india');
    await driver.sleep(1000);
    
    const stateSelect = await driver.findElement(By.id('state'));
    await driver.wait(until.elementIsEnabled(stateSelect), 2000);
    await stateSelect.sendKeys('maharashtra');
    await driver.sleep(1000);
    
    const citySelect = await driver.findElement(By.id('city'));
    await driver.wait(until.elementIsEnabled(citySelect), 2000);
    await citySelect.sendKeys('nagpur');
    
    // Fill passwords
    await driver.findElement(By.id('password')).sendKeys(testData.valid.password);
    await driver.findElement(By.id('confirmPassword')).sendKeys(testData.valid.password);
    
    // Check terms
    await driver.findElement(By.id('terms')).click();
    
    // Submit form
    await driver.sleep(1000);
    const submitBtn = await driver.findElement(By.id('submitBtn'));
    await submitBtn.click();
    
    // Wait for success message
    await driver.sleep(1500);
    
    // Check for success alert
    const alertBox = await driver.findElement(By.id('alertBox'));
    const alertText = await alertBox.getText();
    console.log('  ✅ Success message:', alertText);
    
    // Take screenshot
    const screenshot2 = await driver.takeScreenshot();
    fs.writeFileSync('success-state.png', screenshot2, 'base64');
    console.log('  📸 Screenshot saved: success-state.png\n');
}

// Test Flow C - Form Logic Validation
async function testFormLogic(driver) {
    console.log('📝 Test Flow C - Form Logic Validation');
    
    // Refresh page
    await driver.navigate().refresh();
    await driver.sleep(1000);
    
    // Test 1: Dynamic dropdowns
    console.log('  Testing dynamic dropdowns...');
    const countrySelect = await driver.findElement(By.id('country'));
    await countrySelect.sendKeys('usa');
    await driver.sleep(500);
    
    // Check if state dropdown is enabled
    const stateSelect = await driver.findElement(By.id('state'));
    const stateEnabled = await stateSelect.isEnabled();
    console.log('    State dropdown enabled after country selection:', stateEnabled);
    
    await stateSelect.sendKeys('california');
    await driver.sleep(500);
    
    // Check if city dropdown is enabled
    const citySelect = await driver.findElement(By.id('city'));
    const cityEnabled = await citySelect.isEnabled();
    console.log('    City dropdown enabled after state selection:', cityEnabled);
    
    // Test 2: Password strength meter
    console.log('  Testing password strength meter...');
    const passwordField = await driver.findElement(By.id('password'));
    
    // Test weak password
    await passwordField.clear();
    await passwordField.sendKeys('weak');
    await driver.sleep(500);
    let strengthBar = await driver.findElement(By.id('strengthBar'));
    let strengthClass = await strengthBar.getAttribute('class');
    console.log('    Weak password class:', strengthClass);
    
    // Test strong password
    await passwordField.clear();
    await passwordField.sendKeys('Strong@Pass123!');
    await driver.sleep(500);
    strengthBar = await driver.findElement(By.id('strengthBar'));
    strengthClass = await strengthBar.getAttribute('class');
    console.log('    Strong password class:', strengthClass);
    
    // Test 3: Password mismatch
    console.log('  Testing password mismatch...');
    await driver.findElement(By.id('confirmPassword')).sendKeys('DifferentPass');
    await driver.sleep(500);
    
    const confirmError = await driver.findElement(By.id('confirmPasswordError')).getText();
    console.log('    Password mismatch error:', confirmError);
    
    // Test 4: Email validation (disposable email)
    console.log('  Testing disposable email blocking...');
    const emailField = await driver.findElement(By.id('email'));
    await emailField.clear();
    await emailField.sendKeys('test@tempmail.com');
    await driver.sleep(500);
    
    const emailError = await driver.findElement(By.id('emailError')).getText();
    console.log('    Disposable email error:', emailError);
    
    // Take screenshot of validation tests
    const screenshot3 = await driver.takeScreenshot();
    fs.writeFileSync('validation-tests.png', screenshot3, 'base64');
    console.log('  📸 Screenshot saved: validation-tests.png');
}

// Run all tests
runTests();