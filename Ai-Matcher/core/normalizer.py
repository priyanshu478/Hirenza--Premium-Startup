import re
import numpy as np
from sentence_transformers import SentenceTransformer

# Curated synonym-to-canonical mapping
SKILL_SYNONYMS = {
    "js": "javascript",
    "es6": "javascript",
    "reactjs": "react",
    "react.js": "react",
    "node": "node.js",
    "nodejs": "node.js",
    "py": "python",
    "python3": "python",
    "ml": "machine learning",
    "sklearn": "scikit-learn",
    "postgres": "postgresql",
    "aws cloud": "aws"
}

CANONICAL_SKILLS = list(set(SKILL_SYNONYMS.values()))

class SkillNormalizer:
    def __init__(self, use_ml_fallback=False, similarity_threshold=0.82):
        self.synonym_map = SKILL_SYNONYMS
        self.use_ml_fallback = use_ml_fallback
        self.threshold = similarity_threshold
        
        if self.use_ml_fallback:
            # Lightweight embedding model (~80MB) for semantic fallback
            self.model = SentenceTransformer("all-MiniLM-L6-v2")
            self.canonical_list = CANONICAL_SKILLS
            self.canonical_embeddings = self.model.encode(self.canonical_list, normalize_embeddings=True)

    def normalize_skill(self, raw_skill: str) -> str:
        cleaned = re.sub(r"[^a-z0-9.+#\s]", "", raw_skill.strip().lower())
        
        # 1. Deterministic dictionary lookup
        if cleaned in self.synonym_map:
            return self.synonym_map[cleaned]
        if cleaned in CANONICAL_SKILLS:
            return cleaned
            
        # 2. Optional ML semantic matching for unseen terms
        if self.use_ml_fallback:
            emb = self.model.encode([cleaned], normalize_embeddings=True)[0]
            sims = np.dot(self.canonical_embeddings, emb)
            best_idx = int(np.argmax(sims))
            if sims[best_idx] >= self.threshold:
                return self.canonical_list[best_idx]
                
        return cleaned

    def normalize_list(self, skills: list[str]) -> set[str]:
        return {self.normalize_skill(s) for s in skills}