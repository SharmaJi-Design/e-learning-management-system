from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
db = client['content_db']
count = db.lessons.count_documents({})
print(f'Total lessons: {count}')
lessons = list(db.lessons.find({}, {'title': 1, 'content_type': 1}).limit(15))
for i, lesson in enumerate(lessons, 1):
    content_type = lesson.get('content_type', 'video')
    print(f'{i}. {lesson.get("title", "Unknown")} ({content_type})')
