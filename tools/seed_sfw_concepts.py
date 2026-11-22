"""
Seed Concept Blueprints into workspace.db (Legacy alias for concept_matrix_seeder.py)
Supports CLI arguments:
  --file, -f : Path to custom matrix JSON file
  --blueprints, -b : Path to raw blueprints JSON file
  --category, -c : Target category in workspace.db
"""
import sys
import os

# Delegate to the universal seeder
from tools.concept_matrix_seeder import run_seeder, permute_matrix_spec, DEFAULT_GENRE_SPECS

def generate_all_sfw_blueprints():
    """Generates distinct, production-ready concept blueprints across commercial genres."""
    blueprints = []
    for spec in DEFAULT_GENRE_SPECS:
        bps = permute_matrix_spec(spec, limit=26)
        blueprints.extend(bps)
    return blueprints

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Concept Matrix Seeder")
    parser.add_argument("--file", "-f", help="Path to custom matrix JSON file")
    parser.add_argument("--blueprints", "-b", help="Path to ready-made blueprints JSON file")
    parser.add_argument("--category", "-c", help="Override destination category_key")
    parser.add_argument("--limit", "-l", type=int, default=50, help="Max concepts per block")
    args = parser.parse_args()

    run_seeder(json_file=args.file, blueprints_file=args.blueprints, category=args.category, limit=args.limit)
