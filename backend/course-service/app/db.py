import os
from bson import ObjectId
from typing import Dict, Any

# In-memory courses store
_courses_store: Dict[str, Any] = {}

COURSE_IDS = {
    'class_11_science': ObjectId('64abcdef0000000000000010'),
    'class_11_management': ObjectId('64abcdef0000000000000011'),
    'class_12_science': ObjectId('64abcdef0000000000000012'),
    'class_12_management': ObjectId('64abcdef0000000000000013'),
    'bcsit_sem1': ObjectId('64abcdef0000000000000014'),
    'bcsit_sem2': ObjectId('64abcdef0000000000000015'),
    'bcsit_sem3': ObjectId('64abcdef0000000000000016'),
    'bcsit_sem4': ObjectId('64abcdef0000000000000017'),
    'bcsit_sem5': ObjectId('64abcdef0000000000000018'),
    'bcsit_sem6': ObjectId('64abcdef0000000000000019'),
    'bcsit_sem7': ObjectId('64abcdef0000000000000020'),
    'bcsit_sem8': ObjectId('64abcdef0000000000000021'),
    'bba_general': ObjectId('64abcdef0000000000000022'),
    'bhm': ObjectId('64abcdef0000000000000023'),
    'bba_travel': ObjectId('64abcdef0000000000000024'),
    'full_stack': ObjectId('64abcdef0000000000000001'),
    'cloud_computing': ObjectId('64abcdef0000000000000004'),
    'computer_graphics': ObjectId('64abcdef0000000000000005'),
    'data_analysis': ObjectId('64abcdef0000000000000006'),
    'research_method': ObjectId('64abcdef0000000000000007'),
    'applied_economics': ObjectId('64abcdef0000000000000008'),
    'entrepreneurship_innovation': ObjectId('64abcdef0000000000000009')
}

SEED_COURSES = [
    {'_id': COURSE_IDS['full_stack'], 'title': 'Full-Stack Web Development', 'description': 'Build modern web applications using React, FastAPI, and MongoDB.', 'duration': '12 weeks', 'price': 0, 'level': 'Intermediate'},
    {'_id': COURSE_IDS['cloud_computing'], 'title': 'Cloud Computing', 'description': 'Explore cloud platforms, infrastructure-as-code, and scalable deployment.', 'duration': '10 weeks', 'price': 0, 'level': 'Beginner'},
    {'_id': COURSE_IDS['computer_graphics'], 'title': 'Computer Graphics', 'description': 'Master rendering, animation, and visualization techniques for digital media.', 'duration': '10 weeks', 'price': 0, 'level': 'Intermediate'},
    {'_id': COURSE_IDS['data_analysis'], 'title': 'Data Analysis and Modeling', 'description': 'Learn statistical modeling and data analysis workflows for real-world datasets.', 'duration': '10 weeks', 'price': 0, 'level': 'Beginner'},
    {'_id': COURSE_IDS['research_method'], 'title': 'Research Method', 'description': 'Study research design, analytics methods, and evidence-based project planning.', 'duration': '8 weeks', 'price': 0, 'level': 'Beginner'},
    {'_id': COURSE_IDS['applied_economics'], 'title': 'Applied Economics', 'description': 'Understand economic analysis and decision-making for business and policy.', 'duration': '8 weeks', 'price': 0, 'level': 'Beginner'},
    {'_id': COURSE_IDS['entrepreneurship_innovation'], 'title': 'Entrepreneurship and Innovation', 'description': 'Build startup-ready ideas, innovation strategy, and venture planning skills.', 'duration': '10 weeks', 'price': 0, 'level': 'Beginner'},
    {'_id': COURSE_IDS['class_11_science'], 'title': 'Class 11 Science', 'description': 'Mathematics, Physics, Chemistry, Biology, and Computer Science for Class 11 science students.', 'duration': '12 months', 'price': 0, 'level': 'Class 11'},
    {'_id': COURSE_IDS['class_11_management'], 'title': 'Class 11 Management', 'description': 'Business studies, accounting, economics, and entrepreneurship fundamentals for Class 11 management students.', 'duration': '12 months', 'price': 0, 'level': 'Class 11'},
    {'_id': COURSE_IDS['class_12_science'], 'title': 'Class 12 Science', 'description': 'Advanced Physics, Chemistry, Biology, mathematics, and research skills for Class 12 science students.', 'duration': '12 months', 'price': 0, 'level': 'Class 12'},
    {'_id': COURSE_IDS['class_12_management'], 'title': 'Class 12 Management', 'description': 'Advanced business studies, accounting, finance, and management for Class 12 management students.', 'duration': '12 months', 'price': 0, 'level': 'Class 12'},
    {'_id': COURSE_IDS['bcsit_sem1'], 'title': 'BCSIT Semester 1', 'description': 'Foundations of programming, mathematics, and digital systems for BCSIT semester 1 students.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bcsit_sem2'], 'title': 'BCSIT Semester 2', 'description': 'Object-oriented programming, database systems, and discrete mathematics for BCSIT semester 2.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bcsit_sem3'], 'title': 'BCSIT Semester 3', 'description': 'Data structures, algorithms, web development, and communication skills for BCSIT semester 3.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bcsit_sem4'], 'title': 'BCSIT Semester 4', 'description': 'Software engineering, operating systems, networking, and mobile app development for BCSIT semester 4.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bcsit_sem5'], 'title': 'BCSIT Semester 5', 'description': 'Advanced databases, cloud computing, information security, and analytics for BCSIT semester 5.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bcsit_sem6'], 'title': 'BCSIT Semester 6', 'description': 'AI fundamentals, software quality, project management, and internship preparation for BCSIT semester 6.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bcsit_sem7'], 'title': 'BCSIT Semester 7', 'description': 'Enterprise applications, machine learning, research project planning, and elective specialization for BCSIT semester 7.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bcsit_sem8'], 'title': 'BCSIT Semester 8', 'description': 'Capstone project, advanced database systems, cybersecurity, and career readiness for BCSIT semester 8.', 'duration': '4 months', 'price': 0, 'level': 'Bachelor (BCSIT)'},
    {'_id': COURSE_IDS['bba_general'], 'title': 'BBA Program', 'description': 'Business administration, marketing, accounting, and management skills for modern BBA students.', 'duration': '8 semesters', 'price': 0, 'level': 'Bachelor (BBA)'},
    {'_id': COURSE_IDS['bhm'], 'title': 'BHM Hospitality Management', 'description': 'Hospitality operations, food and beverage management, tourism services, and guest experience for BHM students.', 'duration': '8 semesters', 'price': 0, 'level': 'Bachelor (BHM)'},
    {'_id': COURSE_IDS['bba_travel'], 'title': 'BBA Travel & Tourism', 'description': 'Travel planning, tourism management, hospitality marketing, and destination development for BBA Travel & Tourism.', 'duration': '8 semesters', 'price': 0, 'level': 'Bachelor (BBA Travel & Tourism)'}
]

def _init_courses():
    for course in SEED_COURSES:
        _courses_store[str(course['_id'])] = course

class AsyncIterator:
    def __init__(self, items):
        self.items = items
        self.index = 0
    
    def __aiter__(self):
        return self
    
    async def __anext__(self):
        if self.index >= len(self.items):
            raise StopAsyncIteration
        item = self.items[self.index]
        self.index += 1
        return item

class InMemoryCollection:
    def __init__(self, store):
        self.store = store
    
    def find(self, query=None):
        return AsyncIterator(list(self.store.values()))
    
    async def find_one(self, query):
        for course in self.store.values():
            match = all(str(course.get(k)) == str(v) for k, v in query.items() if not isinstance(v, dict))
            if match:
                return course
        return None
    
    async def insert_one(self, document):
        doc_id = str(document.get('_id', len(self.store)))
        self.store[doc_id] = document
        class InsertResult:
            inserted_id = doc_id
        return InsertResult()

class InMemoryDatabase:
    def __init__(self):
        self.courses = InMemoryCollection(_courses_store)

class InMemoryClient:
    def get_default_database(self):
        return InMemoryDatabase()

client = None

async def init_db():
    global client
    if client is None:
        _init_courses()
        client = InMemoryClient()

def get_database():
    global client
    if client is None:
        _init_courses()
        client = InMemoryClient()
    return client.get_default_database()

def get_courses_collection():
    return get_database().courses
