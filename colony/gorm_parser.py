"""
GORM File Parser v1.0
Reads .gorm and .skill markdown files into structured data.
Converts parsed Gorms into LLM system prompts.
"""

import yaml
import re
from pathlib import Path


def parse_gorm_file(filepath):
    """Parse a .gorm or .skill markdown file into structured data."""
    text = Path(filepath).read_text()

    # Extract YAML frontmatter
    frontmatter_match = re.match(r'^---\n(.+?)\n---\n', text, re.DOTALL)
    if frontmatter_match:
        metadata = yaml.safe_load(frontmatter_match.group(1))
        body = text[frontmatter_match.end():]
    else:
        metadata = {}
        body = text

    # Extract soul statement (blockquote after h1)
    soul_match = re.search(r'^> (.+)$', body, re.MULTILINE)
    soul_statement = soul_match.group(1) if soul_match else ''

    # Extract sections
    sections = {}
    current_section = None
    current_content = []

    for line in body.split('\n'):
        if line.startswith('## '):
            if current_section:
                sections[current_section] = '\n'.join(current_content).strip()
            current_section = line[3:].strip().lower()
            current_content = []
        elif current_section:
            current_content.append(line)

    if current_section:
        sections[current_section] = '\n'.join(current_content).strip()

    # Extract skill references (wiki-links)
    skill_refs = re.findall(r'\[\[(.+?)\]\]', body)

    # Extract triggers
    triggers = re.findall(r'- \*\*(.+?)\*\*: (.+)', sections.get('triggers', ''))

    # Extract habitats
    habitats = re.findall(r'- (.+)', sections.get('habitats', ''))

    return {
        'metadata': metadata,
        'name': metadata.get('name', ''),
        'species': metadata.get('species', 0),
        'biome': metadata.get('biome', ''),
        'evolution': metadata.get('evolution', ''),
        'role': metadata.get('role', ''),
        'soul_statement': soul_statement,
        'soul': sections.get('soul', ''),
        'skills': sections.get('skills', ''),
        'skill_refs': skill_refs,
        'engines': sections.get('engines', ''),
        'triggers': [{'name': t[0], 'condition': t[1]} for t in triggers],
        'habitats': habitats,
        'voice': sections.get('voice', '') if 'voice' not in sections.get('soul', '') else '',
        'raw_markdown': text,
    }


def load_colony(colony_dir):
    """Load an entire colony from a directory."""
    colony_path = Path(colony_dir)

    # Parse colony manifest
    colony_file = colony_path / 'colony.gorm'
    colony = parse_gorm_file(str(colony_file)) if colony_file.exists() else {}

    # Parse all gorm files
    gorms = {}
    gorms_dir = colony_path / 'gorms'
    if gorms_dir.exists():
        for gorm_file in gorms_dir.glob('*.gorm'):
            gorm = parse_gorm_file(str(gorm_file))
            gorms[gorm['name'].lower()] = gorm

    # Parse all skill files
    skills = {}
    skills_dir = colony_path / 'skills'
    if skills_dir.exists():
        for skill_file in skills_dir.glob('*.skill'):
            skill = parse_gorm_file(str(skill_file))
            skills[skill_file.stem] = skill

    return {
        'colony': colony,
        'gorms': gorms,
        'skills': skills,
        'gorm_count': len(gorms),
        'skill_count': len(skills),
    }


def gorm_to_llm_context(gorm, skills=None):
    """Convert a parsed .gorm into LLM system prompt context."""
    lines = []
    lines.append('You are ' + gorm['name'] + '.')
    lines.append('')
    lines.append(gorm['soul_statement'])
    lines.append('')
    lines.append('Biome: ' + gorm['biome'] + '. Role: ' + gorm['role'] + '. Evolution: ' + gorm['evolution'] + '.')
    lines.append('')

    if gorm['soul']:
        lines.append('SOUL:')
        lines.append(gorm['soul'])
        lines.append('')

    # Inline referenced skills
    if skills and gorm.get('skill_refs'):
        lines.append('SKILLS:')
        for ref in gorm['skill_refs']:
            skill_name = ref.split('/')[-1]
            if skill_name in skills:
                lines.append('')
                lines.append('--- ' + skill_name + ' ---')
                s = skills[skill_name]
                if s.get('soul_statement'):
                    lines.append(s['soul_statement'])
                # Include the skill's main content sections
                for section in ['what this skill does', 'process', 'output format']:
                    content = s.get(section, '')
                    if not content and 'sections' in s:
                        content = s.get('sections', {}).get(section, '')
                lines.append('')

    if gorm['skills']:
        lines.append('SKILLS (inline):')
        lines.append(gorm['skills'])
        lines.append('')

    if gorm.get('triggers'):
        lines.append('TRIGGERS:')
        for t in gorm['triggers']:
            lines.append('- ' + t['name'] + ': ' + t['condition'])
        lines.append('')

    if gorm.get('habitats'):
        lines.append('HABITATS:')
        for h in gorm['habitats']:
            lines.append('- ' + h)

    return '\n'.join(lines)


if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1:
        result = parse_gorm_file(sys.argv[1])
        print('Name:', result['name'])
        print('Biome:', result['biome'])
        print('Soul:', result['soul_statement'])
        print('Skills:', len(result['skill_refs']), 'referenced')
        print('Triggers:', len(result['triggers']))
        print('Habitats:', len(result['habitats']))
    else:
        colony = load_colony('.')
        print('Colony:', colony['colony'].get('name', '?'))
        print('Gorms:', colony['gorm_count'])
        print('Skills:', colony['skill_count'])
        for name, gorm in colony['gorms'].items():
            print(' ', name, '-', gorm['biome'], '-', gorm['role'], '-', gorm['soul_statement'][:50])
