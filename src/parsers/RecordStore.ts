/**
 * RecordStore — SQLite interface for GormRecords.
 * One table. Indexed for fast queries by every consumer.
 *
 * This is the SCHEMA DEFINITION — actual SQLite implementation
 * lives in each consuming repo (MFYP uses Python sqlite3,
 * web app uses better-sqlite3, Tauri app uses tauri-plugin-sql).
 */

export const GORM_RECORDS_SCHEMA = `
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

CREATE INDEX IF NOT EXISTS idx_gorm_records_gorm_id ON gorm_records(gorm_id);
CREATE INDEX IF NOT EXISTS idx_gorm_records_engine ON gorm_records(engine);
CREATE INDEX IF NOT EXISTS idx_gorm_records_record_type ON gorm_records(record_type);
CREATE INDEX IF NOT EXISTS idx_gorm_records_confidence ON gorm_records(confidence);
CREATE INDEX IF NOT EXISTS idx_gorm_records_created_at ON gorm_records(created_at);
CREATE INDEX IF NOT EXISTS idx_gorm_records_status ON gorm_records(status);
CREATE INDEX IF NOT EXISTS idx_gorm_records_velocity ON gorm_records(velocity);
`;

/**
 * Query builders — used by every consumer to build standard queries.
 * These are SQL strings, not ORM calls, so they work in Python,
 * TypeScript, and Rust equally.
 */
export const QUERIES = {
  skillFile: (gormId: string) =>
    `SELECT * FROM gorm_records WHERE gorm_id = '${gormId}' AND status = 'active' ORDER BY confidence DESC`,

  morningBrief: (since: number) =>
    `SELECT * FROM gorm_records WHERE created_at > ${since} AND confidence > 0.5 AND status = 'active' ORDER BY confidence DESC LIMIT 20`,

  channelChat: (gormIds: string[], since: number) =>
    `SELECT * FROM gorm_records WHERE gorm_id IN (${gormIds.map(id => `'${id}'`).join(',')}) AND created_at > ${since} ORDER BY created_at ASC`,

  soulCardStats: (gormId: string) => `
    SELECT
      COUNT(*) as total_claims,
      COUNT(CASE WHEN status = 'active' THEN 1 END) as active_claims,
      AVG(confidence) as avg_confidence,
      MIN(created_at) as first_record,
      MAX(created_at) as last_record
    FROM gorm_records
    WHERE gorm_id = '${gormId}'`,

  flaggedRecords: (gormId: string) =>
    `SELECT * FROM gorm_records WHERE gorm_id = '${gormId}' AND status = 'flagged' ORDER BY created_at DESC`,

  patternCandidates: (gormId: string, minCount: number) => `
    SELECT tags, COUNT(*) as cnt, AVG(confidence) as avg_conf
    FROM gorm_records
    WHERE gorm_id = '${gormId}' AND status = 'active' AND confidence < 0.6
    GROUP BY tags
    HAVING cnt >= ${minCount}
    ORDER BY cnt DESC`,

  velocityReport: (gormId: string) =>
    `SELECT * FROM gorm_records WHERE gorm_id = '${gormId}' AND velocity IS NOT NULL AND status = 'active' ORDER BY created_at DESC LIMIT 50`,
};
