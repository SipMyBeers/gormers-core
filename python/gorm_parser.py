"""
.gorm file parser for Python — mirrors the TypeScript GormParser.
Used by MFYP on Ghengis to load Gorm definitions.
"""

import yaml
import os
from typing import Optional


def parse_gorm_file(file_path: str) -> dict:
    """Parse a .gorm.yaml file into a dictionary."""
    with open(file_path, 'r') as f:
        data = yaml.safe_load(f)
    errors = validate_gorm_def(data)
    if errors:
        raise ValueError(f"Invalid .gorm file {file_path}: {', '.join(errors)}")
    return data


def validate_gorm_def(data: dict) -> list[str]:
    """Validate a parsed .gorm definition."""
    errors = []
    identity = data.get('identity', {})
    if not identity.get('name'):
        errors.append('identity.name required')
    if identity.get('species_id') is None:
        errors.append('identity.species_id required')
    if identity.get('biome') not in ('signal', 'scholar', 'craft', 'void', 'founder', 'special'):
        errors.append('identity.biome must be signal/scholar/craft/void/founder/special')
    if not identity.get('soul'):
        errors.append('identity.soul required')

    engines = data.get('engines', {})
    if not engines.get('ahe'):
        errors.append('engines.ahe required')
    if not engines.get('sde'):
        errors.append('engines.sde required')

    if not data.get('voice', {}).get('style'):
        errors.append('voice.style required')

    return errors


def load_gorm_directory(dir_path: str) -> list[dict]:
    """Load all .gorm.yaml files from a directory."""
    gorms = []
    for fname in sorted(os.listdir(dir_path)):
        if fname.endswith('.gorm.yaml'):
            gorms.append(parse_gorm_file(os.path.join(dir_path, fname)))
    return gorms


def get_gorm_by_name(gorms: list[dict], name: str) -> Optional[dict]:
    """Find a Gorm by name (case-insensitive)."""
    for g in gorms:
        if g['identity']['name'].lower() == name.lower():
            return g
    return None


def get_voice_prompt(gorm: dict) -> str:
    """Generate a voice instruction string for use in LLM prompts."""
    voice = gorm.get('voice', {})
    return f"Voice: {voice.get('style', 'neutral')}. Format: {voice.get('format', 'standard')}."


def get_engine_config(gorm: dict, engine: str) -> dict:
    """Get engine configuration for a specific Gorm."""
    return gorm.get('engines', {}).get(engine, {})
