import os
try:
    from motor.motor_asyncio import AsyncIOMotorClient
except Exception:
    AsyncIOMotorClient = None
from bson import ObjectId

mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/content_db")
client = None
ENTREPRENEURSHIP_COURSE_ID = '64abcdef0000000000000009'

ENTREPRENEURSHIP_LESSONS = [
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Introduction to Entrepreneurship and Innovation',
        'description': 'Understand what entrepreneurship is, why innovation matters, and how startups transform ideas into businesses.',
        'video_url': 'https://www.youtube.com/embed/0_rEZRmOeZ8',
        'reading_content': 'Explore the basics of entrepreneurship, key terms, and the difference between an entrepreneur and an inventor. GeeksforGeeks has many practical examples that illustrate how innovation becomes a business opportunity.',
        'duration': '15 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'The Entrepreneurial Mindset',
        'description': 'Learn how innovators think, take risks, and solve problems to create value in a competitive market.',
        'video_url': 'https://www.youtube.com/embed/E1DqgZ2wn2A',
        'reading_content': 'Study the traits of successful entrepreneurs: curiosity, resilience, adaptability, and customer focus. Read chapter-like notes similar to GeeksforGeeks guides to build confidence in entrepreneurial thinking.',
        'duration': '20 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Opportunity Recognition and Idea Validation',
        'description': 'Discover how to identify problems worth solving and validate ideas with market feedback and research.',
        'video_url': 'https://www.youtube.com/embed/JLnmX2tCu0g',
        'reading_content': 'Learn how to evaluate business opportunities, validate assumptions, and use simple research techniques inspired by GeeksforGeeks-style explanations.',
        'duration': '25 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Market Research and Customer Segmentation',
        'description': 'Understand your target audience, define customer segments, and gather insights to make better product decisions.',
        'video_url': 'https://www.youtube.com/embed/VLpk3IhuY2A',
        'reading_content': 'Read about primary and secondary market research, customer personas, and segmentation techniques. The lesson includes practical examples and chapter-style explanations suitable for learners.',
        'duration': '25 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Business Model and Value Proposition',
        'description': 'Learn how to craft a business model canvas and create a compelling value proposition that customers want.',
        'video_url': 'https://www.youtube.com/embed/NX03B2-lqvY',
        'reading_content': 'Study business model components, revenue streams, cost structure, and value proposition design. This reading draws on structured lessons similar to GeeksforGeeks tutorials.',
        'duration': '30 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Innovation and Design Thinking',
        'description': 'Explore the innovation process, design thinking, and product discovery techniques for building better solutions.',
        'video_url': 'https://www.youtube.com/embed/U4N1B0wbZVE',
        'reading_content': 'Review structured innovation workflows, ideation methods, prototyping, and iterative learning with reading material that is easy to follow and implement.',
        'duration': '30 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Startup Funding and Financial Planning',
        'description': 'Understand funding options, financial planning, budgeting, and how to prepare your startup for investment.',
        'video_url': 'https://www.youtube.com/embed/uB_gs2coT7I',
        'reading_content': 'Learn about bootstrapping, angel investment, venture capital, and financial metrics. Read the funding chapter-like guide to build confidence in startup finance.',
        'duration': '25 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Marketing, Branding, and Growth Strategy',
        'description': 'Build marketing plans, brand positioning, and customer acquisition strategies for early-stage businesses.',
        'video_url': 'https://www.youtube.com/embed/5MTWh0XqU6k',
        'reading_content': 'Study digital marketing, branding, social media, and growth frameworks with practical examples crafted like GeeksforGeeks lesson notes.',
        'duration': '30 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Legal Structure, IP, and Business Ethics',
        'description': 'Learn the basics of legal setup, intellectual property, contracts, and ethical business practices.',
        'video_url': 'https://www.youtube.com/embed/OxY4Uv9Ki5E',
        'reading_content': 'Review business legal structure, patents, trademarks, and ethical standards in entrepreneurship with chapter-style reading content.',
        'duration': '20 mins',
        'content_type': 'mixed'
    },
    {
        'course_id': ENTREPRENEURSHIP_COURSE_ID,
        'title': 'Launch, Pitch, and Scale',
        'description': 'Prepare your startup launch, pitch your idea, and plan for growth and scaling in the market.',
        'video_url': 'https://www.youtube.com/embed/ZbNSF1ef6aM',
        'reading_content': 'Learn how to create launch checklists, pitch decks, and scaling strategies. The lesson includes guided reading content and practical examples.',
        'duration': '30 mins',
        'content_type': 'mixed'
    }
]


class InMemoryCollection:
    """In-memory collection for lessons when MongoDB is unavailable."""
    def __init__(self):
        self._store = {}
        self._next = 1

    async def insert_one(self, document):
        _id = f"inmem_{self._next}"
        self._next += 1
        document["_id"] = _id
        self._store[_id] = document
        class InsertResult:
            inserted_id = _id
        return InsertResult()

    async def insert_many(self, documents):
        inserted_ids = []
        for doc in documents:
            result = await self.insert_one(doc)
            inserted_ids.append(result.inserted_id)
        return inserted_ids

    async def find_one(self, query):
        for item in self._store.values():
            if all(str(item.get(key)) == str(value) for key, value in query.items()):
                return item
        return None

    def find(self, query):
        """Async generator for finding matching items."""
        async def generator():
            for item in self._store.values():
                matches = True
                for key, value in query.items():
                    item_value = item.get(key)
                    if isinstance(item_value, ObjectId) or isinstance(value, ObjectId):
                        if str(item_value) != str(value):
                            matches = False
                            break
                    elif item_value != value:
                        matches = False
                        break
                if matches:
                    yield item
        return generator()

    async def count_documents(self, query):
        return sum(1 for item in self._store.values() if all(
            (str(item.get(key)) == str(value) if isinstance(item.get(key), ObjectId) or isinstance(value, ObjectId) else item.get(key) == value)
            for key, value in query.items()
        ))


class InMemoryDatabase:
    """In-memory database with lessons collection."""
    def __init__(self):
        self.lessons = InMemoryCollection()


async def init_db():
    """Initialize database client with fallback to in-memory storage."""
    global client
    if client is not None:
        return

    if AsyncIOMotorClient is not None:
        try:
            client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=2000)
            await client.server_info()  # Test connection
        except Exception:
            client = None

    if client is None:
        client = InMemoryDatabase()

    lessons = get_lessons_collection()
    if await lessons.count_documents({'course_id': ENTREPRENEURSHIP_COURSE_ID}) == 0:
        try:
            await lessons.insert_many(ENTREPRENEURSHIP_LESSONS)
        except Exception:
            pass


def get_database():
    """Get database instance."""
    if client is None:
        raise RuntimeError("Database client is not initialized")

    if hasattr(client, "get_default_database"):
        try:
            database = client.get_default_database()
        except Exception:
            database = None
        if database is not None:
            return database
        return client["content_db"]

    return client


def get_lessons_collection():
    """Get lessons collection."""
    return get_database().lessons
