import logging
import asyncio
from typing import Dict, Any, List, Optional
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.database.seed_data import SEEDED_SCHOLARSHIPS

logger = logging.getLogger("uvicorn")

class MockMongoCollection:
    def __init__(self, name: str, initial_data: Optional[List[Dict[str, Any]]] = None):
        self.name = name
        self.store: List[Dict[str, Any]] = list(initial_data) if initial_data else []

    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for item in self.store:
            match = True
            for k, v in query.items():
                if k == "id" and item.get("id") != v:
                    match = False
                elif k == "user_id" and item.get("user_id") != v:
                    match = False
                elif k == "email" and item.get("email") != v:
                    match = False
                elif item.get(k) != v:
                    match = False
            if match:
                return dict(item)
        return None

    def find(self, query: Optional[Dict[str, Any]] = None):
        class Cursor:
            def __init__(self, data):
                self._data = data

            async def to_list(self, length: Optional[int] = None):
                if length is not None:
                    return self._data[:length]
                return self._data

        filtered = []
        query = query or {}
        for item in self.store:
            match = True
            for k, v in query.items():
                if k == "user_id" and item.get("user_id") != v:
                    match = False
                elif k == "scholarship_id" and item.get("scholarship_id") != v:
                    match = False
                elif k == "category" and item.get("category") != v:
                    match = False
                elif k == "$or":
                    or_match = False
                    for condition in v:
                        for ck, cv in condition.items():
                            if isinstance(cv, dict) and "$regex" in cv:
                                import re
                                pattern = cv["$regex"]
                                flags = re.IGNORECASE if cv.get("$options") == "i" else 0
                                target_val = str(item.get(ck, ""))
                                if re.search(pattern, target_val, flags):
                                    or_match = True
                            elif item.get(ck) == cv:
                                or_match = True
                    if not or_match:
                        match = False
            if match:
                filtered.append(dict(item))
        return Cursor(filtered)

    async def insert_one(self, document: Dict[str, Any]):
        self.store.append(dict(document))
        class InsertResult:
            inserted_id = document.get("id") or document.get("_id") or "mock-id"
        return InsertResult()

    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any], upsert: bool = False):
        item = await self.find_one(query)
        if item:
            set_vals = update.get("$set", {})
            for k, v in set_vals.items():
                item[k] = v
            # update in store
            for idx, el in enumerate(self.store):
                if all(el.get(qk) == qv for qk, qv in query.items()):
                    self.store[idx].update(set_vals)
                    break
        elif upsert:
            new_doc = {**query, **update.get("$set", {})}
            self.store.append(new_doc)

    async def delete_one(self, query: Dict[str, Any]):
        self.store = [item for item in self.store if not all(item.get(k) == v for k, v in query.items())]

    async def count_documents(self, query: Dict[str, Any]) -> int:
        res = await self.find(query).to_list()
        return len(res)


class DatabaseManager:
    client: Optional[AsyncIOMotorClient] = None
    db = None
    is_mock: bool = False
    mock_collections: Dict[str, MockMongoCollection] = {}

    def __init__(self):
        # Initialize mock collections ready with seeded data
        self.mock_collections["scholarships"] = MockMongoCollection("scholarships", SEEDED_SCHOLARSHIPS)
        self.mock_collections["users"] = MockMongoCollection("users")
        self.mock_collections["profiles"] = MockMongoCollection("profiles")
        self.mock_collections["applications"] = MockMongoCollection("applications")
        self.mock_collections["bookmarks"] = MockMongoCollection("bookmarks")
        self.mock_collections["notifications"] = MockMongoCollection("notifications")
        self.mock_collections["documents"] = MockMongoCollection("documents")
        self.mock_collections["chat_history"] = MockMongoCollection("chat_history")
        self.mock_collections["activity_logs"] = MockMongoCollection("activity_logs")

    async def connect_db(self):
        try:
            self.client = AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=1500)
            # Ping to verify connection
            await self.client.admin.command('ping')
            self.db = self.client[settings.DATABASE_NAME]
            self.is_mock = False
            logger.info("Connected successfully to MongoDB Motor driver.")

            # Synchronize updated scholarships into MongoDB
            for sch in SEEDED_SCHOLARSHIPS:
                await self.db.scholarships.update_one(
                    {"id": sch["id"]},
                    {"$set": sch},
                    upsert=True
                )
            logger.info("Synchronized initial scholarships into MongoDB.")

        except Exception as e:
            logger.warning(f"MongoDB connection failed: {e}. Switching seamlessly to In-Memory Resilient DB Store.")
            self.is_mock = True

    def get_collection(self, name: str):
        if self.is_mock or self.db is None:
            if name not in self.mock_collections:
                self.mock_collections[name] = MockMongoCollection(name)
            return self.mock_collections[name]
        return self.db[name]

db_manager = DatabaseManager()
