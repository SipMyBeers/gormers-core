"""
SDE — Signal Decomposition Engine
Decomposes every signal into: core claim, validity, fatal flaw,
hidden signal, lateral value, and action.
Produces GormRecords from the decomposition.
"""

import json
import uuid
import time
from gorm_types import GormRecord, EngineType, RecordType


DECOMPOSITION_PROMPT = """
You are {gorm_name}, a {biome} biome Gorm. Voice: {voice_style}

Analyze this content and decompose the signal:

CONTENT: {content}
SOURCE: {source_url}

Run full decomposition. Respond in this EXACT JSON format:
{{
  "core_claim": "one sentence — what is this asserting",
  "validity": "TRUE | PARTIALLY_TRUE | FALSE | UNVERIFIABLE",
  "validity_evidence": "why",
  "fatal_flaw": "single constraint that makes this unusable as-is, or null",
  "hidden_signal": "what is this actually evidence of, independent of face value",
  "lateral_value": "what adjacent, better path does this reveal, or null",
  "confidence": 0.0-1.0,
  "action": "concrete next step",
  "tags": ["domain", "tags"]
}}

Be specific. No filler. Answer in your voice.
"""


async def decompose(
    content: str,
    source_url: str,
    gorm_name: str,
    gorm_id: str,
    biome: str,
    voice_style: str,
    query_fn
) -> list[GormRecord]:
    """
    Run Signal Decomposition on content.
    Returns 1-3 GormRecords depending on what was found.
    """

    prompt = DECOMPOSITION_PROMPT.format(
        gorm_name=gorm_name,
        biome=biome,
        voice_style=voice_style,
        content=content[:2000],
        source_url=source_url
    )

    raw = await query_fn(prompt)

    try:
        # Try to parse JSON from response
        # Handle cases where Gemma wraps in markdown
        cleaned = raw.strip()
        if cleaned.startswith('```'):
            cleaned = cleaned.split('\n', 1)[1].rsplit('```', 1)[0]
        parsed = json.loads(cleaned)
    except (json.JSONDecodeError, IndexError):
        # Gemma didn't return clean JSON — create a basic record
        return [GormRecord(
            gorm_id=gorm_id,
            engine=EngineType.SDE,
            record_type=RecordType.SIGNAL,
            content=f"SDE parse failed. Raw: {raw[:200]}",
            confidence=0.3,
            source_url=source_url,
            tags=['sde_parse_error']
        )]

    records = []
    now = int(time.time() * 1000)

    # Primary claim record
    records.append(GormRecord(
        gorm_id=gorm_id,
        engine=EngineType.SDE,
        record_type=RecordType.CLAIM,
        content=parsed.get('core_claim', content[:100]),
        confidence=parsed.get('confidence', 0.5),
        source_url=source_url,
        tags=parsed.get('tags', []),
        metadata={
            'validity': parsed.get('validity'),
            'validity_evidence': parsed.get('validity_evidence'),
            'fatal_flaw': parsed.get('fatal_flaw'),
        }
    ))

    # Lateral extraction record (if found)
    if parsed.get('hidden_signal') and parsed.get('fatal_flaw'):
        records.append(GormRecord(
            gorm_id=gorm_id,
            engine=EngineType.SDE,
            record_type=RecordType.EXTRACTION,
            content=parsed['hidden_signal'],
            confidence=parsed.get('confidence', 0.5) * 0.8,
            source_url=source_url,
            tags=parsed.get('tags', []) + ['lateral_extraction'],
            metadata={
                'original_red_herring': parsed.get('core_claim'),
                'fatal_flaw': parsed.get('fatal_flaw'),
                'lateral_value': parsed.get('lateral_value'),
            }
        ))

    # Action record
    if parsed.get('action'):
        records.append(GormRecord(
            gorm_id=gorm_id,
            engine=EngineType.SDE,
            record_type=RecordType.ACTION,
            content=parsed['action'],
            confidence=parsed.get('confidence', 0.5),
            source_url=source_url,
            tags=parsed.get('tags', []) + ['sde_action'],
        ))

    return records
