import os
from bson import ObjectId

mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/enrollment_db')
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

    async def find_one(self, query):
        for item in self._store.values():
            if all(item.get(key) == value for key, value in query.items()):
                return item
        return None

    async def find(self, query):
        async def generator():
            for item in self._store.values():
                if all(item.get(key) == value for key, value in query.items()):
                    yield item
        return generator()

    async def update_one(self, query, update, upsert=False):
        item = await self.find_one(query)
        if item:
            if '$set' in update:
                item.update(update['$set'])
            class UpdateResult:
                matched_count = 1
                modified_count = 1
            return UpdateResult()
        if upsert:
            new_doc = {**query}
            if '$set' in update:
                new_doc.update(update['$set'])
            result = await self.insert_one(new_doc)
            class UpdateResult:
                matched_count = 0
                modified_count = 0
                upserted_id = result.inserted_id
            return UpdateResult()
        class UpdateResult:
            matched_count = 0
            modified_count = 0
        return UpdateResult()

    def find(self, query):
        async def generator():
            for item in self._store.values():
                if all(item.get(key) == value for key, value in query.items()):
                    yield item
        return generator()

    async def count_documents(self, query):
        return sum(1 for item in self._store.values() if all(item.get(key) == value for key, value in query.items()))


class InMemoryDB:
    def __init__(self):
        self.enrollments = InMemoryCollection()
        self.progress = InMemoryCollection()


async def init_db():
    global client
    if client is not None:
        return

    if AsyncIOMotorClient is not None:
        try:
            client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=2000)
            # Test connection. This may raise if MongoDB is unavailable.
            await client.server_info()
            return
        except Exception:
            client = None

    client = InMemoryDB()


def get_database():
    if client is None:
        raise RuntimeError('Database client is not initialized')

    if hasattr(client, 'get_default_database'):
        try:
            database = client.get_default_database()
        except Exception:
            database = None
        if database is None:
            database = client['enrollment_db']
        return database
    return client


def get_enrollments_collection():
    return get_database().enrollments


def get_progress_collection():
    return get_database().progress
