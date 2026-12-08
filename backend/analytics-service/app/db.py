import os
from bson import ObjectId

mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017')
try:
    from motor.motor_asyncio import AsyncIOMotorClient
except Exception:
    AsyncIOMotorClient = None

client = None

class InMemoryCollection:
    def __init__(self):
        self._store = {}
        self._next = 1

    async def insert_one(self, document):
        _id = f'inmem_{self._next}'
        self._next += 1
        document['_id'] = _id
        self._store[_id] = document
        class InsertResult:
            inserted_id = _id
        return InsertResult()

    async def find(self, query):
        return [item for item in self._store.values() if all(item.get(key) == value for key, value in query.items())]

    async def find_one(self, query):
        for item in self._store.values():
            if all(item.get(key) == value for key, value in query.items()):
                return item
        return None

    async def count_documents(self, query):
        return sum(1 for item in self._store.values() if all(item.get(key) == value for key, value in query.items()))


class SimulatedDatabase:
    def __init__(self):
        self.courses = InMemoryCollection()
        self.profiles = InMemoryCollection()
        self.certificates = InMemoryCollection()


class InMemoryDB:
    def __init__(self):
        self.course_db = SimulatedDatabase()
        self.user_db = SimulatedDatabase()
        self.certificate_db = SimulatedDatabase()


async def init_db():
    global client
    if client is not None:
        return

    if AsyncIOMotorClient is not None:
        try:
            client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=2000)
            await client.server_info()
            return
        except Exception:
            client = None

    client = InMemoryDB()


def get_database(name: str):
    if client is None:
        raise RuntimeError('Database client is not initialized')

    if hasattr(client, 'get_default_database'):
        try:
            database = client.get_default_database()
        except Exception:
            database = None
        if database is None:
            return client[name]
        return database
    return getattr(client, name)


def get_courses_collection():
    return get_database('course_db').courses


def get_profiles_collection():
    return get_database('user_db').profiles


def get_certificates_collection():
    return get_database('certificate_db').certificates
