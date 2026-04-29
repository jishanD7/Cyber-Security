# filepath: utils.py
"""
Utility functions for URL Safety Checker
Contains helper functions for URL validation and analysis
"""

import re
from urllib.parse import urlparse


def is_valid_url_format(url):
    """
    Check if URL has valid format (must start with http:// or https://)
    Args:
        url: The URL string to check
    Returns:
        bool: True if valid format, False otherwise
    """
    # Check if URL starts with http:// or https://
    pattern = r'^https?://'
    return bool(re.match(pattern, url.strip()))


def extract_domain(url):
    """
    Extract domain from URL
    Args:
        url: The full URL string
    Returns:
        str: The domain name or None if invalid
    """
    try:
        parsed = urlparse(url)
        domain = parsed.netloc
        # Remove port if present
        if ':' in domain:
            domain = domain.split(':')[0]
        return domain if domain else None
    except:
        return None


def has_ip_address(url):
    """
    Check if URL contains an IP address instead of a domain
    Args:
        url: The URL to check
    Returns:
        bool: True if IP address found, False otherwise
    """
    # Pattern to match IPv4 addresses
    ip_pattern = r'\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b'
    return bool(re.search(ip_pattern, url))


def count_subdomains(domain):
    """
    Count the number of subdomains in a domain
    Args:
        domain: The domain string
    Returns:
        int: Number of subdomains
    """
    if not domain:
        return 0
    
    parts = domain.split('.')
    # If more than 2 parts, we have subdomains
    # e.g., www.example.com has 1 subdomain (www)
    # e.g., sub.www.example.com has 2 subdomains
    if len(parts) > 2:
        return len(parts) - 2
    return 0


def check_suspicious_keywords(url):
    """
    Check for suspicious keywords in URL
    Args:
        url: The URL to check
    Returns:
        list: List of suspicious keywords found
    """
    suspicious_keywords = [
        'login', 'verify', 'bank', 'password', 'secure', 
        'account', 'update', 'confirm', 'signin', 'wallet',
        'crypto', 'free', 'gift', 'reward', 'prize'
    ]
    
    url_lower = url.lower()
    found_keywords = []
    
    for keyword in suspicious_keywords:
        if keyword in url_lower:
            found_keywords.append(keyword)
    
    return found_keywords


def check_suspicious_tld(domain):
    """
    Check for suspicious top-level domains
    Args:
        domain: The domain to check
    Returns:
        str: The TLD if suspicious, None otherwise
    """
    if not domain:
        return None
    
    suspicious_tlds = ['.xyz', '.tk', '.ml', '.top', '.ga', '.cf', '.gq']
    
    domain_lower = domain.lower()
    for tld in suspicious_tlds:
        if domain_lower.endswith(tld):
            return tld
    
    return None


def check_unusual_characters(url):
    """
    Check for unusual characters in URL that might indicate phishing
    Args:
        url: The URL to check
    Returns:
        list: List of unusual characters found
    """
    unusual_chars = ['@', '_', '%', '--', '//']
    found = []
    
    for char in unusual_chars:
        if char in url:
            found.append(char)
    
    return found


def is_url_shortener(domain):
    """
    Check if domain is a known URL shortener
    Args:
        domain: The domain to check
    Returns:
        bool: True if it's a known shortener
    """
    if not domain:
        return False
    
    known_shorteners = [
        'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly',
        'is.gd', 'buff.ly', 'adf.ly', 'j.mp', 'tr.im'
    ]
    
    domain_lower = domain.lower()
    return domain_lower in known_shorteners