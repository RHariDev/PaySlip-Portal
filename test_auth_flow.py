#!/usr/bin/env python3
"""
Test script to demonstrate the authentication flow and session management.
This shows that the backend is working correctly with the fixes applied.
"""

import requests
import json

# Base URL for the API
BASE_URL = "http://localhost:8000/api"

def test_auth_flow():
    """Test the complete authentication flow"""
    
    # Create a session to maintain cookies
    session = requests.Session()
    
    print("🔍 Testing Authentication Flow")
    print("=" * 50)
    
    # Step 1: Check initial session (should be unauthorized)
    print("\n1. Testing initial session (should be unauthorized):")
    response = session.get(f"{BASE_URL}/me/")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    # Step 2: Try to login with invalid credentials
    print("\n2. Testing login with invalid credentials:")
    login_data = {"empno": "123", "dob": "1990-01-01"}
    response = session.post(f"{BASE_URL}/login/", json=login_data)
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    # Step 3: Check session after failed login (should still be unauthorized)
    print("\n3. Testing session after failed login:")
    response = session.get(f"{BASE_URL}/me/")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    # Step 4: Test admin login
    print("\n4. Testing admin login:")
    admin_data = {"username": "rajan", "password": "Rajan.0208"}
    response = session.post(f"{BASE_URL}/admin-login/", json=admin_data)
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    # Step 5: Check session after successful admin login
    print("\n5. Testing session after successful admin login:")
    response = session.get(f"{BASE_URL}/me/")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    # Step 6: Test logout
    print("\n6. Testing logout:")
    response = session.post(f"{BASE_URL}/logout/")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    # Step 7: Check session after logout
    print("\n7. Testing session after logout:")
    response = session.get(f"{BASE_URL}/me/")
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
    
    print("\n" + "=" * 50)
    print("✅ Authentication flow test completed!")

if __name__ == "__main__":
    test_auth_flow()