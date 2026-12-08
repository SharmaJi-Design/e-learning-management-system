import os
from datetime import datetime
from bson import ObjectId

mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/certificate_db')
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

    async def insert_many(self, documents):
        for document in documents:
            await self.insert_one(document)

    async def find_one(self, query):
        for item in self._store.values():
            if all(str(item.get(key)) == str(value) for key, value in query.items()):
                return item
        return None

    async def find(self, query):
        return [item for item in self._store.values() if all(item.get(key) == value for key, value in query.items())]

    async def count_documents(self, query):
        return sum(1 for item in self._store.values() if all(item.get(key) == value for key, value in query.items()))


class InMemoryDB:
    def __init__(self):
        self.certificates = InMemoryCollection()


async def init_db():
    global client
    if client is not None:
        return

    if AsyncIOMotorClient is not None:
        try:
            client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=2000)
            await _seed_initial_data()
            return
        except Exception:
            client = None

    client = InMemoryDB()
    await _seed_initial_data()


def get_database():
    if client is None:
        raise RuntimeError('Database client is not initialized')

    if hasattr(client, 'get_default_database'):
        try:
            database = client.get_default_database()
        except Exception:
            database = None
        if database is None:
            database = client['certificate_db']
        return database
    return client


def get_certificates_collection():
    return get_database().certificates


async def _seed_initial_data():
    certificates = get_certificates_collection()
    count = await certificates.count_documents({})
    if count == 0:
        await certificates.insert_many([
            {
                '_id': ObjectId('000000000000000000000021'),
                'course_id': 'full-stack-web',
                'email': 'student@example.com',
                'issued_at': datetime.utcnow(),
                'status': 'issued'
            }
        ])
