import type { GormRecord, VelocityScore } from '../types/GormRecord';
import type { GormDef } from '../types/GormDef';

/**
 * Every engine implements this interface.
 * Engines read GormRecords and write GormRecords. Nothing else.
 */
export interface GormEngine {
  name: string;
  code: string;              // 'SDE' | 'CVE' | 'AHE' etc.

  /**
   * Process a new piece of content and produce GormRecords.
   * Called by the MFYP orchestrator when content enters the pipeline.
   */
  process(
    content: EngineInput,
    gorm: GormDef,
    existingRecords: GormRecord[]
  ): Promise<GormRecord[]>;

  /**
   * Periodic maintenance — CVE re-validation, AHE drift check, etc.
   * Called by MFYP on a schedule (hourly, daily, weekly per engine).
   */
  maintain?(
    gorm: GormDef,
    records: GormRecord[]
  ): Promise<GormRecord[]>;
}

export interface EngineInput {
  url?: string;
  text?: string;
  content_type?: string;
  raw_content?: string;       // fetched page/video content
  extracted_data?: Record<string, unknown>;  // structured data from content
  thread_context?: GormRecord[];  // prior records in this thread
  user_context?: UserContext;
}

export interface UserContext {
  // From ACE
  location?: { lat: number; lng: number; name: string };
  time: number;
  calendar_next?: { title: string; start: number; location?: string };
  available_minutes?: number;
  active_app?: string;
  session_duration_minutes?: number;

  // From IVE / User Model
  approval_rate_by_gorm?: Record<string, number>;
  content_preferences?: Record<string, number>;
  deferred_tasks?: string[];
  work_hours?: { deep: [number, number]; responsive: [number, number]; browse: [number, number] };
  tool_preferences?: Record<string, string>;  // { reminders: 'apple_reminders', tasks: 'notion' }
  marketplace_preferences?: string[];
}
