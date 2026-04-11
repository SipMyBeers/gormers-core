"""
GormEngineLoader — loads .gorm definitions and provides them to engines.
Used by the MFYP orchestrator to configure each engine
with the correct Gorm personality and settings.
"""

from gorm_parser import load_gorm_directory, get_gorm_by_name, get_voice_prompt, get_engine_config


class GormEngineLoader:

    def __init__(self, gorms_dir: str = 'gorms'):
        self.gorms = load_gorm_directory(gorms_dir)
        self._by_name = {g['identity']['name'].lower(): g for g in self.gorms}
        self._by_id = {g['identity']['species_id']: g for g in self.gorms}

    def get(self, name: str) -> dict:
        return self._by_name.get(name.lower())

    def get_by_id(self, species_id: int) -> dict:
        return self._by_id.get(species_id)

    def voice_prompt(self, name: str) -> str:
        gorm = self.get(name)
        if not gorm:
            return "Voice: neutral."
        return get_voice_prompt(gorm)

    def engine_config(self, name: str, engine: str) -> dict:
        gorm = self.get(name)
        if not gorm:
            return {}
        return get_engine_config(gorm, engine)

    def soul(self, name: str) -> str:
        gorm = self.get(name)
        return gorm['identity']['soul'] if gorm else ''

    def habitats(self, name: str) -> list[str]:
        gorm = self.get(name)
        return gorm.get('habitats', {}).get('domains', []) if gorm else []

    def triggers(self, name: str) -> list[dict]:
        gorm = self.get(name)
        return gorm.get('triggers', []) if gorm else []

    def all_names(self) -> list[str]:
        return [g['identity']['name'] for g in self.gorms]

    def all_by_biome(self, biome: str) -> list[dict]:
        return [g for g in self.gorms if g['identity']['biome'] == biome]
