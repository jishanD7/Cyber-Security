// filepath: static/script.js

/**
 * URL Safety Checker - Frontend JavaScript
 * Handles form submission and displays results
 */

// DOM Elements
const urlForm = document.getElementById('urlForm');
const urlInput = document.getElementById('urlInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');
const errorSection = document.getElementById('errorSection');

// Event Listeners
urlForm.addEventListener('submit', handleSubmit);

// Handle form submission
async function handleSubmit(e) {
    e.preventDefault();
    
    const url = urlInput.value.trim();
    
    // Validate input
    if (!url) {
        showError('Please enter a URL');
        return;
    }
    
    // Show loading state
    setLoading(true);
    
    try {
        // Send request to backend
        const response = await fetch('/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ url: url })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'An error occurred');
        }
        
        // Display results
        displayResults(data);
        
    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(false);
    }
}

// Display analysis results
function displayResults(data) {
    // Hide error section
    errorSection.style.display = 'none';
    
    // Show results section
    resultsSection.style.display = 'block';
    
    // Update classification
    const classificationText = document.getElementById('classificationText');
    const riskLevelText = document.getElementById('riskLevelText');
    const classificationIcon = document.getElementById('classificationIcon');
    
    classificationText.textContent = data.classification;
    riskLevelText.textContent = data.risk_level || 'Unknown';
    
    // Set color class based on classification
    const colorClass = getColorClass(data.classification);
    classificationText.className = colorClass;
    
    // Update icon
    updateIcon(classificationIcon, data.classification);
    
    // Update score
    const scoreValue = document.getElementById('scoreValue');
    const scoreBar = document.getElementById('scoreBar');
    
    scoreValue.textContent = `${data.score}/100`;
    scoreBar.style.width = `${data.score}%`;
    
    // Remove old color classes
    scoreBar.classList.remove('safe', 'suspicious', 'danger', 'invalid');
    
    // Add new color class
    if (data.score >= 80) {
        scoreBar.classList.add('safe');
    } else if (data.score >= 50) {
        scoreBar.classList.add('suspicious');
    } else {
        scoreBar.classList.add('danger');
    }
    
    // Update reasons
    const reasonsList = document.getElementById('reasonsList');
    reasonsList.innerHTML = '';
    
    if (data.reasons && data.reasons.length > 0) {
        data.reasons.forEach(reason => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="reason-icon">✓</span>
                <span>${escapeHtml(reason)}</span>
            `;
            reasonsList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.innerHTML = '<span class="reason-icon">✓</span><span>No issues found</span>';
        reasonsList.appendChild(li);
    }
    
    // Update warnings
    const warningsCard = document.getElementById('warningsCard');
    const warningsList = document.getElementById('warningsList');
    
    if (data.warnings && data.warnings.length > 0) {
        warningsCard.style.display = 'block';
        warningsList.innerHTML = '';
        
        data.warnings.forEach(warning => {
            const li = document.createElement('li');
            li.innerHTML = `<span>⚠️ ${escapeHtml(warning)}</span>`;
            warningsList.appendChild(li);
        });
    } else {
        warningsCard.style.display = 'none';
    }
    
    // Update timestamp
    const timestampText = document.getElementById('timestampText');
    timestampText.textContent = data.timestamp || '--';
    
    // Update card border color
    const classificationCard = document.querySelector('.classification-card');
    classificationCard.style.borderLeftColor = data.color || '#22c55e';
}

// Update icon based on classification
function updateIcon(iconElement, classification) {
    let iconSvg = '';
    
    switch (classification) {
        case 'Safe':
            iconSvg = `
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                </svg>
            `;
            iconElement.className = 'classification-icon safe';
            break;
            
        case 'Suspicious':
            iconSvg = `
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M12 9V13M12 17H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <path d="M10.29 3.86L1.82 18C1.64 18.3 1.56 18.65 1.59 19C1.62 19.35 1.75 19.69 1.96 19.97C2.17 20.25 2.45 20.47 2.78 20.59C3.11 20.71 3.47 20.73 3.82 20.64L12 18.77L20.18 20.64C20.53 20.73 20.89 20.71 21.22 20.59C21.55 20.47 21.83 20.25 22.04 19.97C22.25 19.69 22.38 19.35 22.41 19C22.44 18.65 22.36 18.3 22.18 18L13.71 3.86C13.5 3.57 13.21 3.36 12.87 3.25C12.53 3.14 12.17 3.14 11.83 3.25C11.49 3.36 11.2 3.57 10.99 3.86H10.29Z" stroke="currentColor" stroke-width="2"/>
                </svg>
            `;
            iconElement.className = 'classification-icon suspicious';
            break;
            
        case 'High Risk':
            iconSvg = `
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M10.29 3.86L1.82 18C1.64 18.3 1.56 18.65 1.59 19C1.62 19.35 1.75 19.69 1.96 19.97C2.17 20.25 2.45 20.47 2.78 20.59C3.11 20.71 3.47 20.73 3.82 20.64L12 18.77L20.18 20.64C20.53 20.73 20.89 20.71 21.22 20.59C21.55 20.47 21.83 20.25 22.04 19.97C22.25 19.69 22.38 19.35 22.41 19C22.44 18.65 22.36 18.3 22.18 18L13.71 3.86C13.5 3.57 13.21 3.36 12.87 3.25C12.53 3.14 12.17 3.14 11.83 3.25C11.49 3.36 11.2 3.57 10.99 3.86H10.29Z" stroke="currentColor" stroke-width="2"/>
                    <path d="M12 9V13M12 17H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
            `;
            iconElement.className = 'classification-icon danger';
            break;
            
        default: // Invalid URL
            iconSvg = `
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                    <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
            `;
            iconElement.className = 'classification-icon invalid';
            break;
    }
    
    iconElement.innerHTML = iconSvg;
}

// Get color class based on classification
function getColorClass(classification) {
    switch (classification) {
        case 'Safe':
            return 'safe';
        case 'Suspicious':
            return 'suspicious';
        case 'High Risk':
            return 'danger';
        default:
            return 'invalid';
    }
}

// Show error message
function showError(message) {
    resultsSection.style.display = 'none';
    errorSection.style.display = 'block';
    
    const errorText = document.getElementById('errorText');
    errorText.textContent = message;
}

// Set loading state
function setLoading(isLoading) {
    const btnText = analyzeBtn.querySelector('.btn-text');
    const btnLoading = analyzeBtn.querySelector('.btn-loading');
    
    if (isLoading) {
        analyzeBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
    } else {
        analyzeBtn.disabled = false;
        btnText.style.display = 'block';
        btnLoading.style.display = 'none';
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add Enter key support
urlInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        urlForm.dispatchEvent(new Event('submit'));
    }
});