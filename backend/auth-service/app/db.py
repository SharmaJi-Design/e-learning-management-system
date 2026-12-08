import hashlib
import os
from typing import Dict, Any

# In-memory user store for local testing (no MongoDB dependency)
_users_store: Dict[str, Any] = {}

# Initialize with admin and test users
def _init_admin_user():
    admin_password_hash = hashlib.sha256('admin123'.encode()).hexdigest()
    _users_store['user_admin'] = {
        '_id': 'user_admin',
        'email': 'admin@example.com',
        'full_name': 'Admin User',
        'password': admin_password_hash,
        'roles': ['admin'],
        'is_active': True
    }
    
    # Add test student user for easy login
    test_password_hash = hashlib.sha256('student123'.encode()).hexdigest()
    _users_store['user_student'] = {
        '_id': 'user_student',
        'email': 'student@example.com',
        'full_name': 'Test Student',
        'password': test_password_hash,
        'roles': ['student'],
        'is_active': True
    }
    
    # Add test instructor user
    instructor_password_hash = hashlib.sha256('instructor123'.encode()).hexdigest()
    _users_store['user_instructor'] = {
        '_id': 'user_instructor',
        'email': 'instructor@example.com',
        'full_name': 'Test Instructor',
        'password': instructor_password_hash,
        'roles': ['instructor'],
        'is_active': True
    }

class InMemoryCollection:
    def __init__(self, store: Dict[str, Any]):
        self.store = store
    
    async def find_one(self, query: Dict[str, Any]):
        for user in self.store.values():
            match = all(user.get(k) == v for k, v in query.items())
            if match:
                return user
        return None
    
    async def insert_one(self, document: Dict[str, Any]):
        doc_id = f"user_{len(self.store)}"
        document['_id'] = doc_id
        self.store[doc_id] = document
        class InsertResult:
            inserted_id = doc_id
        return InsertResult()

class InMemoryDatabase:
    def __init__(self):
        self.users = InMemoryCollection(_users_store)

class InMemoryClient:
    def get_default_database(self):
        return InMemoryDatabase()

client: InMemoryClient | None = None

async def init_db():
    global client
    if client is None:
        _init_admin_user()
        client = InMemoryClient()

def get_users_collection():
    global client
    if client is None:
        # Lazily initialize the in-memory client so endpoints can be used
        # even if the startup event didn't run for some reason.
        _init_admin_user()
        client = InMemoryClient()
    return client.get_default_database().users
