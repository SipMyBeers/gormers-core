"""
GormRecord types for Python — mirrors @gormers/core TypeScript types exactly.
Copy this file to any Python project that needs to read/write GormRecords.
"""

from dataclasses import dataclass, field
from typing import Optional
from enum import Enum
import uuid
import time
import json
import sqlite3


class EngineType(str, Enum):
    SDE = 'SDE'
    CVE = 'CVE'
    PTE = 'PTE'
    NVE = 'NVE'
    TTE = 'TTE'
    IVE = 'IVE'
    ACE = 'ACE'
    AHE = 'AHE'
    MANUAL = 'MANUAL'
    COMMANDER = 'COMMANDER'


class RecordType(str, Enum):
    CLAIM = 'claim'
    SIGNAL = 'signal'
    PATTERN = 'pattern'
    FLAG = 'flag'
    TRACE = 'trace'
    VELOCITY = 'velocity'
    CONTEXT = 'context'
    OBSERVATION = 'observation'
    EXTRACTION = 'extraction'
    ACTION = 'action'


class VelocityScore(str, Enum):
    DISCOVERY = 'DISCOVERY'
    EARLY = 'EARLY'
    EMERGING = 'EMERGING'
    MAINSTREAM = 'MAINSTREAM'
    SATURATED = 'SATURATED'


class RecordStatus(str, Enum):
    ACTIVE = 'active'
    FLAGGED = 'flagged'
    DEPRECATED = 'deprecated'
    VALIDATED = 'validated'


@dataclass
class GormRecord:
    gorm_id: str
    engine: str
    record_type: str
    content: str
    confidence: float
    source_url: str = ''
    source_type: str = 'internal'
    source_depth: int = 0
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    created_at: int = field(default_factory=lambda: int(time.time() * 1000))
    reviewed_at: Optional[int] = None
    expires_at: Optional[int] = None
    tags: list[str] = field(default_factory=list)
    related_ids: list[str] = field(default_factory=list)
    velocity: Optional[str] = None
    trust_score: Optional[float] = None
    status: str = 'active'
    flagged_by: Optional[str] = None
    metadata: dict = field(default_factory=dict)

    def to_db_row(self) -> tuple:
        return (
            self.id, self.gorm_id, self.engine, self.record_type,
            self.content, self.confidence,
            self.source_url, self.source_type, self.source_depth,
            self.created_at, self.reviewed_at, self.expires_at,
            json.dumps(self.tags), json.dumps(self.related_ids),
            self.velocity, self.trust_score,
            self.status, self.flagged_by,
            json.dumps(self.metadata)
        )

    @classmethod
    def from_db_row(cls, row: tuple) -> 'GormRecord':
        return cls(
            id=row[0], gorm_id=row[1], engine=row[2], record_type=row[3],
            content=row[4], confidence=row[5],
            source_url=row[6], source_type=row[7], source_depth=row[8],
            created_at=row[9], reviewed_at=row[10], expires_at=row[11],
            tags=json.loads(row[12]), related_ids=json.loads(row[13]),
            velocity=row[14], trust_score=row[15],
            status=row[16], flagged_by=row[17],
            metadata=json.loads(row[18])
        )


GORM_RECORDS_SCHEMA = """
CREATE TABLE IF NOT EXISTS gorm_records (
  id TEXT PRIMARY KEY,
  gorm_id TEXT NOT NULL,
  engine TEXT NOT NULL,
  record_type TEXT NOT NULL,
  content TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 0.0,
  source_url TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT 'internal',
  source_depth INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER,
  expires_at INTEGER,
  tags TEXT NOT NULL DEFAULT '[]',
  related_ids TEXT NOT NULL DEFAULT '[]',
  velocity TEXT,
  trust_score REAL,
  status TEXT NOT NULL DEFAULT 'active',
  flagged_by TEXT,
  metadata TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS idx_gr_gorm ON gorm_records(gorm_id);
CREATE INDEX IF NOT EXISTS idx_gr_engine ON gorm_records(engine);
CREATE INDEX IF NOT EXISTS idx_gr_type ON gorm_records(record_type);
CREATE INDEX IF NOT EXISTS idx_gr_conf ON gorm_records(confidence);
CREATE INDEX IF NOT EXISTS idx_gr_created ON gorm_records(created_at);
CREATE INDEX IF NOT EXISTS idx_gr_status ON gorm_records(status);
"""


def init_db(db_path: str) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path)
    conn.executescript(GORM_RECORDS_SCHEMA)
    conn.commit()
    return conn


def insert_record(conn: sqlite3.Connection, record: GormRecord):
    conn.execute(
        """INSERT INTO gorm_records VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        record.to_db_row()
    )
    conn.commit()


def get_skill_file(conn: sqlite3.Connection, gorm_id: str) -> list[GormRecord]:
    rows = conn.execute(
        "SELECT * FROM gorm_records WHERE gorm_id = ? AND status = 'active' ORDER BY confidence DESC",
        (gorm_id,)
    ).fetchall()
    return [GormRecord.from_db_row(r) for r in rows]


def get_evolution_stage(skill_claims: int) -> dict:
    if skill_claims >= 2000:
        return {'suffix': 'Apex', 'tier': 4, 'description': 'It sees the move before it happens'}
    if skill_claims >= 500:
        return {'suffix': 'Prime', 'tier': 3, 'description': "The domain doesn't hide from this"}
    if skill_claims >= 100:
        return {'suffix': 'Mark', 'tier': 2, 'description': 'Pattern recognition engaged'}
    return {'suffix': None, 'tier': 1, 'description': 'Learning the domain'}
