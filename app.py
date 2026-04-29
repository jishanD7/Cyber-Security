# filepath: app.py
"""
URL Safety Checker - Flask Web Application
Main application file that handles routes and form processing
"""

from flask import Flask, render_template, request, jsonify
from checker import analyze_url, get_risk_level, get_color_for_classification
import os

# Create Flask app
app = Flask(__name__)

# Configure app
app.config['SECRET_KEY'] = 'url-safety-checker-secret-key-2024'
app.config['DEBUG'] = True


@app.route('/')
def index():
    """
    Home page - renders the main UI
    """
    return render_template('index.html')


@app.route('/analyze', methods=['POST'])
def analyze():
    """
    API endpoint to analyze a URL
    Accepts POST request with URL data
    Returns JSON with analysis results
    """
    try:
        # Get URL from request
        data = request.get_json()
        
        if not data or 'url' not in data:
            return jsonify({
                'error': 'Please provide a URL to analyze'
            }), 400
        
        url = data.get('url', '').strip()
        
        # Validate input
        if not url:
            return jsonify({
                'error': 'Please enter a URL'
            }), 400
        
        # Analyze the URL
        result = analyze_url(url)
        
        # Add additional info
        result['risk_level'] = get_risk_level(result['score'])
        result['color'] = get_color_for_classification(result['classification'])
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({
            'error': f'An error occurred while analyzing the URL: {str(e)}'
        }), 500


@app.route('/test-cases')
def test_cases():
    """
    Test cases page - shows example URLs and their expected results
    """
    test_urls = [
        {
            'url': 'hello123',
            'expected': 'Invalid',
            'description': 'Missing protocol (http:// or https://)'
        },
        {
            'url': 'google.com',
            'expected': 'Invalid',
            'description': 'Missing protocol'
        },
        {
            'url': 'https://google.com',
            'expected': 'Safe',
            'description': 'Valid HTTPS with clean domain'
        },
        {
            'url': 'http://secure-login-bank.xyz',
            'expected': 'Suspicious',
            'description': 'HTTP + suspicious keywords + suspicious TLD'
        },
        {
            'url': 'https://192.168.1.1/login',
            'expected': 'Suspicious',
            'description': 'Uses IP address instead of domain'
        }
    ]
    
    results = []
    for test in test_urls:
        analysis = analyze_url(test['url'])
        results.append({
            'url': test['url'],
            'expected': test['expected'],
            'actual': analysis['classification'],
            'score': analysis['score'],
            'description': test['description'],
            'match': test['expected'] in analysis['classification'] or 
                     (test['expected'] == 'Invalid' and 'Invalid' in analysis['classification'])
        })
    
    return render_template('test_cases.html', results=results)


# Error handlers
@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Page not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Internal server error'}), 500


# Run the application
if __name__ == '__main__':
    print("\n" + "="*50)
    print("  URL Safety Checker - Starting...")
    print("="*50)
    print("\n  Open your browser and visit:")
    print("  http://127.0.0.1:5000")
    print("\n  Press Ctrl+C to stop the server")
    print("="*50 + "\n")
    
    # Run the app
    app.run(host='127.0.0.1', port=5000, debug=True)