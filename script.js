const locationData = {
    india: {
        states: {
            maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
            delhi: ['New Delhi', 'Dwarka', 'Rohini', 'Saket'],
            karnataka: ['Bangalore', 'Mysore', 'Hubli', 'Mangalore'],
            telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Gachibowli']
        }
    },
    usa: {
        states: {
            california: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'],
            texas: ['Houston', 'Austin', 'Dallas', 'San Antonio'],
            newyork: ['New York City', 'Buffalo', 'Rochester', 'Albany']
        }
    },
    uk: {
        states: {
            england: ['London', 'Manchester', 'Birmingham', 'Liverpool'],
            scotland: ['Edinburgh', 'Glasgow', 'Aberdeen', 'Dundee'],
            wales: ['Cardiff', 'Swansea', 'Newport', 'Wrexham']
        }
    },
    canada: {
        states: {
            ontario: ['Toronto', 'Ottawa', 'Mississauga', 'Hamilton'],
            quebec: ['Montreal', 'Quebec City', 'Laval', 'Gatineau'],
            britishcolumbia: ['Vancouver', 'Victoria', 'Surrey', 'Burnaby']
        }
    }
};

// Disposable email domains to block
const disposableEmailDomains = [
    'tempmail.com', 'throwaway.email', '10minutemail.com', 
    'guerrillamail.com', 'mailinator.com', 'temp-mail.org'
];

//getting form element
const form = document.getElementById('registrationForm');
const submitBtn = document.getElementById('submitBtn');
const alertBox = document.getElementById('alertBox');

//get all form fields
const fields = {
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    age: document.getElementById('age'),
    address: document.getElementById('address'),
    country: document.getElementById('country'),
    state: document.getElementById('state'),
    city: document.getElementById('city'),
    password: document.getElementById('password'),
    confirmPassword: document.getElementById('confirmPassword'),
    terms: document.getElementById('terms')
};

//init form
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    setupDynamicDropdowns();
});

//setup all event listeners
function setupEventListeners() {
    // Real-time validation for text inputs
    fields.firstName.addEventListener('input', () => validateName('firstName'));
    fields.lastName.addEventListener('input', () => validateName('lastName'));
    fields.email.addEventListener('input', validateEmail);
    fields.phone.addEventListener('input', validatePhone);
    fields.age.addEventListener('input', validateAge);
    fields.password.addEventListener('input', validatePassword);
    fields.confirmPassword.addEventListener('input', validateConfirmPassword);
    
    
    document.querySelectorAll('input[name="gender"]').forEach(radio => {
        radio.addEventListener('change', validateGender);
    });
    
    
    fields.terms.addEventListener('change', validateTerms);
    
    
    form.addEventListener('submit', handleSubmit);
    
    
    form.addEventListener('input', checkFormValidity);
    form.addEventListener('change', checkFormValidity);
}


function setupDynamicDropdowns() {
    fields.country.addEventListener('change', updateStates);
    fields.state.addEventListener('change', updateCities);
}

// Validation functions
function validateName(fieldName) {
    const field = fields[fieldName];
    const value = field.value.trim();
    const errorElement = document.getElementById(`${fieldName}Error`);
    
    if (value.length < 2) {
        showError(field, errorElement, 'Name must be at least 2 characters');
        return false;
    } else if (!/^[a-zA-Z\s]+$/.test(value)) {
        showError(field, errorElement, 'Name can only contain letters and spaces');
        return false;
    } else {
        clearError(field, errorElement);
        return true;
    }
}

function validateEmail() {
    const field = fields.email;
    const value = field.value.trim();
    const errorElement = document.getElementById('emailError');
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(value)) {
        showError(field, errorElement, 'Please enter a valid email address');
        return false;
    }
    
    // Check for disposable email
    const domain = value.split('@')[1];
    if (disposableEmailDomains.includes(domain)) {
        showError(field, errorElement, 'Disposable email addresses are not allowed');
        return false;
    }
    
    clearError(field, errorElement);
    return true;
}

function validatePhone() {
    const field = fields.phone;
    const value = field.value.trim();
    const errorElement = document.getElementById('phoneError');
    const country = fields.country.value;
    
    // Phone validation based on country
    let phoneRegex;
    switch(country) {
        case 'india':
            phoneRegex = /^(\+91|0)?[6-9]\d{9}$/;
            break;
        case 'usa':
            phoneRegex = /^(\+1)?[2-9]\d{2}[2-9]\d{2}\d{4}$/;
            break;
        default:
            phoneRegex = /^\+?[\d\s-()]+$/;
    }
    
    if (!phoneRegex.test(value.replace(/[\s-]/g, ''))) {
        showError(field, errorElement, 'Please enter a valid phone number for selected country');
        return false;
    }
    
    clearError(field, errorElement);
    return true;
}

function validateAge() {
    const field = fields.age;
    const value = parseInt(field.value);
    const errorElement = document.getElementById('ageError');
    
    if (value && (value < 1 || value > 150)) {
        showError(field, errorElement, 'Age must be between 1 and 150');
        return false;
    }
    
    clearError(field, errorElement);
    return true;
}

function validateGender() {
    const errorElement = document.getElementById('genderError');
    const selected = document.querySelector('input[name="gender"]:checked');
    
    if (!selected) {
        errorElement.textContent = 'Please select a gender';
        return false;
    }
    
    errorElement.textContent = '';
    return true;
}

function validatePassword() {
    const field = fields.password;
    const value = field.value;
    const errorElement = document.getElementById('passwordError');
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    
    if (value.length < 8) {
        showError(field, errorElement, 'Password must be at least 8 characters');
        strengthBar.className = 'strength-bar';
        strengthText.textContent = '';
        return false;
    }
    
    // Calculate password strength
    let strength = 0;
    if (value.length >= 8) strength++;
    if (value.length >= 12) strength++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) strength++;
    if (/\d/.test(value)) strength++;
    if (/[!@#$%^&*]/.test(value)) strength++;
    
    // Update strength meter
    if (strength <= 2) {
        strengthBar.className = 'strength-bar weak';
        strengthText.className = 'strength-text weak';
        strengthText.textContent = 'Weak password';
    } else if (strength <= 3) {
        strengthBar.className = 'strength-bar medium';
        strengthText.className = 'strength-text medium';
        strengthText.textContent = 'Medium strength';
    } else {
        strengthBar.className = 'strength-bar strong';
        strengthText.className = 'strength-text strong';
        strengthText.textContent = 'Strong password';
    }
    
    clearError(field, errorElement);
    
    // Also validate confirm password if it has value
    if (fields.confirmPassword.value) {
        validateConfirmPassword();
    }
    
    return true;
}

function validateConfirmPassword() {
    const field = fields.confirmPassword;
    const errorElement = document.getElementById('confirmPasswordError');
    
    if (field.value !== fields.password.value) {
        showError(field, errorElement, 'Passwords do not match');
        return false;
    }
    
    clearError(field, errorElement);
    return true;
}

function validateTerms() {
    const errorElement = document.getElementById('termsError');
    
    if (!fields.terms.checked) {
        errorElement.textContent = 'You must accept the terms and conditions';
        return false;
    }
    
    errorElement.textContent = '';
    return true;
}

// Dynamic dropdown functions
function updateStates() {
    const country = fields.country.value;
    const stateSelect = fields.state;
    const citySelect = fields.city;
    
    // Clear existing options
    stateSelect.innerHTML = '<option value="">Select State</option>';
    citySelect.innerHTML = '<option value="">Select City</option>';
    
    if (country && locationData[country]) {
        stateSelect.disabled = false;
        const states = Object.keys(locationData[country].states);
        
        states.forEach(state => {
            const option = document.createElement('option');
            option.value = state;
            option.textContent = state.charAt(0).toUpperCase() + state.slice(1).replace(/([A-Z])/g, ' $1');
            stateSelect.appendChild(option);
        });
    } else {
        stateSelect.disabled = true;
        citySelect.disabled = true;
    }
    
    validateCountry();
}

function updateCities() {
    const country = fields.country.value;
    const state = fields.state.value;
    const citySelect = fields.city;
    
    // Clear existing options
    citySelect.innerHTML = '<option value="">Select City</option>';
    
    if (country && state && locationData[country].states[state]) {
        citySelect.disabled = false;
        const cities = locationData[country].states[state];
        
        cities.forEach(city => {
            const option = document.createElement('option');
            option.value = city.toLowerCase().replace(/\s/g, '');
            option.textContent = city;
            citySelect.appendChild(option);
        });
    } else {
        citySelect.disabled = true;
    }
    
    validateState();
}

function validateCountry() {
    const field = fields.country;
    const errorElement = document.getElementById('countryError');
    
    if (!field.value) {
        showError(field, errorElement, 'Please select a country');
        return false;
    }
    
    clearError(field, errorElement);
    return true;
}

function validateState() {
    const field = fields.state;
    const errorElement = document.getElementById('stateError');
    
    if (!field.value && fields.country.value) {
        showError(field, errorElement, 'Please select a state');
        return false;
    }
    
    clearError(field, errorElement);
    return true;
}

function validateCity() {
    const field = fields.city;
    const errorElement = document.getElementById('cityError');
    
    if (!field.value && fields.state.value) {
        showError(field, errorElement, 'Please select a city');
        return false;
    }
    
    clearError(field, errorElement);
    return true;
}

// Helper functions
function showError(field, errorElement, message) {
    field.classList.add('error');
    errorElement.textContent = message;
}

function clearError(field, errorElement) {
    field.classList.remove('error');
    errorElement.textContent = '';
}

function showAlert(message, type) {
    alertBox.textContent = message;
    alertBox.className = `alert-box ${type}`;
    alertBox.style.display = 'block';
    
    if (type === 'success') {
        setTimeout(() => {
            alertBox.style.display = 'none';
        }, 5000);
    }
}

// Check overall form validity
function checkFormValidity() {
    const isValid = 
        validateName('firstName') &&
        validateName('lastName') &&
        validateEmail() &&
        validatePhone() &&
        validateGender() &&
        validateCountry() &&
        validateState() &&
        validateCity() &&
        fields.password.value.length >= 8 &&
        fields.confirmPassword.value === fields.password.value &&
        fields.terms.checked;
    
    submitBtn.disabled = !isValid;
}

// Handle form submission
function handleSubmit(e) {
    e.preventDefault();
    
    // Final validation
    const validations = [
        validateName('firstName'),
        validateName('lastName'),
        validateEmail(),
        validatePhone(),
        validateAge(),
        validateGender(),
        validateCountry(),
        validateState(),
        validateCity(),
        validatePassword(),
        validateConfirmPassword(),
        validateTerms()
    ];
    
    if (validations.every(v => v !== false)) {
        // Show success message
        showAlert('Registration Successful! Your profile has been submitted successfully.', 'success');
        
        // Log form data (for testing)
        const formData = new FormData(form);
        console.log('Form submitted with data:');
        for (let [key, value] of formData.entries()) {
            console.log(`${key}: ${value}`);
        }
        
        // Reset form after 2 seconds
        setTimeout(() => {
            form.reset();
            submitBtn.disabled = true;
            fields.state.disabled = true;
            fields.city.disabled = true;
            document.getElementById('strengthBar').className = 'strength-bar';
            document.getElementById('strengthText').textContent = '';
        }, 2000);
    } else {
        showAlert('Please fill all required fields correctly', 'error');
    }
}
