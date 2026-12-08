import os
from datetime import datetime
from bson import ObjectId

mongo_uri = os.getenv('MONGO_URI', 'mongodb://localhost:27017/quiz_db')

# Try to import motor, but allow an in-memory fallback for local development
try:
    from motor.motor_asyncio import AsyncIOMotorClient
except Exception:
    AsyncIOMotorClient = None

client = None


class InMemoryCollection:
    def __init__(self):
        self._store = {}
        self._next = 1

    async def insert_one(self, doc):
        _id = f'inmem_{self._next}'
        self._next += 1
        doc['_id'] = _id
        self._store[_id] = doc
        class R:
            inserted_id = _id
        return R()

    async def insert_many(self, docs):
        res = []
        for d in docs:
            r = await self.insert_one(d)
            res.append(r.inserted_id)
        return res

    async def find_one(self, query):
        for v in self._store.values():
            match = True
            for k, val in query.items():
                if k == '_id' and isinstance(val, ObjectId):
                    if str(v.get('_id')) != str(val):
                        match = False
                        break
                elif v.get(k) != val:
                    match = False
                    break
            if match:
                return v
        return None

    async def delete_one(self, query):
        to_del = None
        for k, v in self._store.items():
            match = True
            for qk, qv in query.items():
                if v.get(qk) != qv:
                    match = False
                    break
            if match:
                to_del = k
                break
        class R:
            deleted_count = 0
        if to_del:
            del self._store[to_del]
            R.deleted_count = 1
        return R()

    async def count_documents(self, query):
        c = 0
        for v in self._store.values():
            match = True
            for k, val in query.items():
                if v.get(k) != val:
                    match = False
                    break
            if match:
                c += 1
        return c

    def find(self, query):
        async def gen():
            for v in self._store.values():
                match = True
                for k, val in query.items():
                    if v.get(k) != val:
                        match = False
                        break
                if match:
                    yield v
        return gen()


class InMemoryDB:
    def __init__(self):
        self.quizzes = InMemoryCollection()
        self.quiz_submissions = InMemoryCollection()


async def init_db():
    global client
    if client is not None:
        return

    # If motor is available, try connecting to MongoDB; otherwise use in-memory DB
    if AsyncIOMotorClient is not None:
        try:
            client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=2000)
            # Force server selection to detect connectivity
            await client.server_info()
            await _seed_initial_data()
            return
        except Exception:
            client = None

    # Fallback to in-memory DB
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
            database = client['quiz_db']
        return database
    return client


def get_quizzes_collection():
    if client is None:
        raise RuntimeError('Database client is not initialized')
    if hasattr(client, 'get_default_database'):
        return get_database().quizzes
    return client.quizzes


def get_submissions_collection():
    if client is None:
        raise RuntimeError('Database client is not initialized')
    if hasattr(client, 'get_default_database'):
        return get_database().quiz_submissions
    return client.quiz_submissions


async def _seed_initial_data():
    quizzes = get_quizzes_collection()
    existing = await quizzes.count_documents({})
    if existing == 0:
        sample_quizzes = [
            {
                '_id': ObjectId('000000000000000000000011'),
                'title': 'React Fundamentals Quiz',
                'course_id': 'react-frontend',
                'description': 'Test your knowledge of React components, hooks, and state management.',
                'questions': [
                    {
                        'prompt': 'What hook is used for side effects in React?',
                        'choices': ['useState', 'useEffect', 'useMemo', 'useCallback'],
                        'correct_choice': 1
                    },
                    {
                        'prompt': 'Which prop is used to pass children to a component?',
                        'choices': ['children', 'slots', 'items', 'content'],
                        'correct_choice': 0
                    }
                ],
                'created_at': datetime.utcnow()
            },
            {
                '_id': ObjectId('000000000000000000000012'),
                'title': 'Backend API Basics',
                'course_id': 'python-backend',
                'description': 'Quiz on REST principles, FastAPI, and JSON responses.',
                'questions': [
                    {
                        'prompt': 'Which HTTP method is idempotent?',
                        'choices': ['POST', 'PUT', 'PATCH', 'CONNECT'],
                        'correct_choice': 1
                    },
                    {
                        'prompt': 'What status code indicates success with no content?',
                        'choices': ['200', '204', '404', '500'],
                        'correct_choice': 1
                    }
                ],
                'created_at': datetime.utcnow()
            }
        ]
        # If using motor collection, insert_many is awaited; in-memory insert_many is also awaitable
        await quizzes.insert_many(sample_quizzes)
