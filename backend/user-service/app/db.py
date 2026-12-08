import os
from typing import Dict, Any

# In-memory user profiles store for local testing (no MongoDB dependency)
_profiles_store: Dict[str, Any] = {}

def _init_default_profiles():
    """Initialize with default user profiles."""
    _profiles_store['admin@example.com'] = {
        '_id': 'user_admin',
        'email': 'admin@example.com',
        'full_name': 'Admin User',
        'avatar_url': '',
        'selected_course': None
    }
    _profiles_store['student@example.com'] = {
        '_id': 'user_student',
        'email': 'student@example.com',
        'full_name': 'Test Student',
        'avatar_url': '',
        'selected_course': None
    }
    _profiles_store['instructor@example.com'] = {
        '_id': 'user_instructor',
        'email': 'instructor@example.com',
        'full_name': 'Test Instructor',
        'avatar_url': '',
        'selected_course': None
    }

class InMemoryCollection:
    def __init__(self, store: Dict[str, Any]):
        self.store = store
    
    async def find_one(self, query: Dict[str, Any]):
        for profile in self.store.values():
            match = all(profile.get(k) == v for k, v in query.items())
            if match:
                return profile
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
        self.profiles = InMemoryCollection(_profiles_store)

class InMemoryClient:
    def get_default_database(self):
        return InMemoryDatabase()

client: InMemoryClient | None = None

async def init_db():
    global client
    if client is None:
        _init_default_profiles()
        client = InMemoryClient()

def get_database():
    global client
    if client is None:
        # Lazily initialize if needed
        _init_default_profiles()
        client = InMemoryClient()
    return client.get_default_database()

def get_profiles_collection():
    return get_database().profiles
