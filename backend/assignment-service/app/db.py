import os
from bson import ObjectId
from datetime import datetime

mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/assignment_db')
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
        inserted_ids = []
        for document in documents:
            result = await self.insert_one(document)
            inserted_ids.append(result.inserted_id)
        return inserted_ids

    async def find_one(self, query):
        for item in self._store.values():
            if all(str(item.get(key)) == str(value) for key, value in query.items()):
                return item
        return None

    async def delete_one(self, query):
        for key, item in list(self._store.items()):
            if all(str(item.get(k)) == str(v) for k, v in query.items()):
                del self._store[key]
                class DeleteResult:
                    deleted_count = 1
                return DeleteResult()
        class DeleteResult:
            deleted_count = 0
        return DeleteResult()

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
            data = {**query}
            if '$set' in update:
                data.update(update['$set'])
            await self.insert_one(data)
            class UpdateResult:
                matched_count = 0
                modified_count = 0
                upserted_id = data['_id']
            return UpdateResult()

        class UpdateResult:
            matched_count = 0
            modified_count = 0
        return UpdateResult()

    async def count_documents(self, query):
        return sum(1 for item in self._store.values() if all(item.get(key) == value for key, value in query.items()))

    def find(self, query):
        async def generator():
            for item in self._store.values():
                if all(item.get(key) == value for key, value in query.items()):
                    yield item
        return generator()


class InMemoryDB:
    def __init__(self):
        self.assignments = InMemoryCollection()
        self.submissions = InMemoryCollection()


async def _seed_initial_data(assignments):
    existing_count = await assignments.count_documents({})
    if existing_count == 0:
        sample_assignments = [
            {
                '_id': ObjectId('000000000000000000000001'),
                'course_id': 'full-stack-web',
                'title': 'Build a Project Landing Page',
                'description': 'Create a responsive landing page using HTML, CSS, and JavaScript.',
                'due_date': datetime.utcnow().isoformat(),
                'points': 100
            },
            {
                '_id': ObjectId('000000000000000000000002'),
                'course_id': 'python-backend',
                'title': 'REST API Design Challenge',
                'description': 'Design and implement a RESTful API endpoint using FastAPI.',
                'due_date': datetime.utcnow().isoformat(),
                'points': 120
            },
            {
                '_id': ObjectId('000000000000000000000003'),
                'course_id': 'react-frontend',
                'title': 'React Component Portfolio',
                'description': 'Build a small React app with reusable components and routing.',
                'due_date': datetime.utcnow().isoformat(),
                'points': 90
            }
        ]
        await assignments.insert_many(sample_assignments)


async def init_db():
    global client
    if client is not None:
        return

    if AsyncIOMotorClient is not None:
        try:
            client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=2000)
            await _seed_initial_data(get_assignments_collection())
            return
        except Exception:
            client = None

    client = InMemoryDB()
    await _seed_initial_data(client.assignments)


def get_database():
    if client is None:
        raise RuntimeError('Database client is not initialized')

    if hasattr(client, 'get_default_database'):
        try:
            database = client.get_default_database()
        except Exception:
            database = None

        if database is None:
            database = client['assignment_db']
        return database

    return client


def get_assignments_collection():
    return get_database().assignments


def get_submissions_collection():
    return get_database().submissions
