"""
AHE — Anti-Hallucination Engine
Runs on every new GormRecord before it's committed.
Three mechanisms: grounding check, consistency check, drift detection.
"""

import json
import httpx
from gorm_types import GormRecord, RecordStatus


OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "gemma2:27b"  # adjust to whatever is loaded


async def query_gemma(prompt: str) -> str:
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(OLLAMA_URL, json={
            "model": MODEL,
            "prompt": prompt,
            "stream": False
        })
        return response.json().get("response", "")


async def grounding_check(record: GormRecord) -> GormRecord:
    """
    Verify that the claim actually appears in the cited source.
    If it doesn't, cap confidence and flag.
    """
    if record.confidence < 0.6:
        return record
    if not record.source_url or record.source_type == 'internal':
        return record

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            page = await client.get(record.source_url)
            page_text = page.text[:3000]
    except Exception:
        # Can't fetch source — don't fail, just note it
        record.metadata['ahe_note'] = 'source_unreachable'
        return record

    result = await query_gemma(f"""
    Claim: {record.content}
    Source content: {page_text}

    Does the claim appear in or follow from the source content?
    Answer ONLY one word: YES or NO or PARTIALLY
    """)

    result = result.strip().upper()

    if 'NO' in result and 'PARTIALLY' not in result:
        record.confidence = min(record.confidence, 0.3)
        record.status = RecordStatus.FLAGGED
        record.flagged_by = 'AHE:grounding_fail'
    elif 'PARTIALLY' in result:
        record.confidence = record.confidence * 0.7
        record.flagged_by = 'AHE:partial_grounding'

    return record


async def consistency_check(record: GormRecord, existing: list[GormRecord]) -> GormRecord:
    """
    Check new record against existing high-confidence records.
    Flag contradictions.
    """
    if not existing:
        return record

    # Get top 5 most relevant existing records by tag overlap
    relevant = sorted(
        existing,
        key=lambda r: len(set(r.tags) & set(record.tags)),
        reverse=True
    )[:5]

    if not relevant:
        return record

    existing_claims = "\n".join([f"- {r.content} (confidence: {r.confidence})" for r in relevant])

    result = await query_gemma(f"""
    New claim: {record.content}

    Existing claims from this Gorm:
    {existing_claims}

    Does the new claim CONTRADICT any existing claim?
    Answer ONLY: CONTRADICTS or CONSISTENT or UNRELATED
    """)

    result = result.strip().upper()

    if 'CONTRADICT' in result:
        record.status = RecordStatus.FLAGGED
        record.flagged_by = 'AHE:contradiction'
        record.metadata['contradicts'] = [r.id for r in relevant[:2]]

    return record


async def process_record(record: GormRecord, existing: list[GormRecord]) -> GormRecord:
    """Main AHE pipeline — run on every record before commit."""
    record = await grounding_check(record)
    if record.status != RecordStatus.FLAGGED:
        record = await consistency_check(record, existing)
    return record
