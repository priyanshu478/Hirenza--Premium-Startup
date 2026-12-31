import re
import math

# Curated synonym-to-canonical mapping
SKILL_SYNONYMS = {
    # JavaScript
    "js": "javascript",
    "es6": "javascript",
    "ecmascript": "javascript",

    # React
    "reactjs": "react",
    "react.js": "react",

    # Node and backend
    "node": "node.js",
    "nodejs": "node.js",
    "expressjs": "express",
    "express.js": "express",

    # Python
    "py": "python",
    "python3": "python",

    # Machine learning
    "ml": "machine learning",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",

    # Databases
    "mongo": "mongodb",
    "mongo db": "mongodb",
    "postgres": "postgresql",
    "postgre sql": "postgresql",

    # Cloud
    "aws cloud": "aws",
    "amazon web services": "aws",
    "google cloud platform": "gcp",

    # TypeScript
    "ts": "typescript",

    # C++
    "cpp": "c++",
    "cplusplus": "c++",

    # Next.js
    "nextjs": "next.js",

        # Digital Marketing
    "search engine optimization": "seo",
    "search engine marketing": "sem",
    "google adwords": "google ads",
    "adwords": "google ads",
    "facebook ads": "meta ads",
    "instagram ads": "meta ads",
    "social media management": "social media marketing",
    "social media": "social media marketing",
    "email campaigns": "email marketing",
    "google analytics 4": "google analytics",
    "ga4": "google analytics",
    "keyword analysis": "keyword research",
    "content creation": "content marketing",
    "performance advertising": "performance marketing",
    "influencer campaigns": "influencer marketing",
    "market research": "market research",

    # Other common aliases
    "tailwind": "tailwind css",
    "ms sql": "sql server",
    "mssql": "sql server",
}

CANONICAL_SKILLS = sorted(set(SKILL_SYNONYMS.values()) | {
    # Programming languages
    "python",
    "javascript",
    "typescript",
    "java",
    "c",
    "c++",
    "c#",
    "go",
    "golang",
    "rust",
    "php",
    "ruby",
    "kotlin",
    "swift",

    # Frontend
    "html",
    "css",
    "react",
    "angular",
    "vue",
    "next.js",
    "tailwind css",
    "bootstrap",
    "redux",

    # Backend
    "node.js",
    "express",
    "django",
    "flask",
    "fastapi",
    "spring boot",
    "spring",
    "asp.net",
    "rest api",
    "graphql",

    # Databases
    "mongodb",
    "mysql",
    "postgresql",
    "sql",
    "sql server",
    "redis",
    "sqlite",
    "firebase",

    # Tools and cloud
    "git",
    "github",
    "docker",
    "kubernetes",
    "aws",
    "azure",
    "gcp",
    "linux",
    "jenkins",

    # AI / Data
    "machine learning",
    "deep learning",
    "artificial intelligence",
    "data science",
    "data analysis",
    "pandas",
    "numpy",
    "scikit-learn",
    "tensorflow",
    "pytorch",
    "opencv",

    # Design and testing
    "figma",
    "ui/ux",
    "selenium",
    "pytest",
    "jest",

    # Digital Marketing
    "seo",
    "sem",
    "google ads",
    "meta ads",
    "social media marketing",
    "content marketing",
    "email marketing",
    "google analytics",
    "keyword research",
    "campaign management",
    "lead generation",
    "copywriting",
    "marketing automation",
    "performance marketing",
    "affiliate marketing",
    "influencer marketing",
    "branding",
    "market research",
    "crm",
    "canva",
})



class SkillNormalizer:
    def __init__(self, use_ml_fallback=False, similarity_threshold=0.82):
        if not isinstance(use_ml_fallback, bool):
            raise ValueError("ML fallback flag must be a boolean.")

        if (
            isinstance(similarity_threshold, bool)
            or not isinstance(similarity_threshold, (int, float))
            or not math.isfinite(similarity_threshold)
            or not 0 <= similarity_threshold <= 1
        ):
            raise ValueError(
                "Similarity threshold must be a finite number between 0 and 1."
            )

        self.synonym_map = SKILL_SYNONYMS
        self.use_ml_fallback = use_ml_fallback
        self.threshold = float(similarity_threshold)

        if self.use_ml_fallback:
            import numpy as np
            from sentence_transformers import SentenceTransformer

            self.np = np
            self.model = SentenceTransformer("all-MiniLM-L6-v2")

            self.canonical_list = CANONICAL_SKILLS
            self.canonical_embeddings = self.model.encode(
                self.canonical_list,
                normalize_embeddings=True
            )

    def normalize_skill(self, raw_skill: str) -> str:
        if not isinstance(raw_skill, str):
            raise ValueError("Skill must be a string.")
        cleaned = re.sub(
            r"[^a-z0-9.+#\s]",
            "",
            raw_skill.strip().lower()
        )

        # 1. Deterministic dictionary lookup
        if cleaned in self.synonym_map:
            return self.synonym_map[cleaned]

        if cleaned in CANONICAL_SKILLS:
            return cleaned

        # 2. Optional ML semantic matching
        if self.use_ml_fallback and cleaned:
            emb = self.model.encode(
                [cleaned],
                normalize_embeddings=True
            )[0]

            sims = self.np.dot(
                self.canonical_embeddings,
                emb
            )

            best_idx = int(self.np.argmax(sims))

            if sims[best_idx] >= self.threshold:
                return self.canonical_list[best_idx]

        return cleaned

    def normalize_list(self, skills: list[str]) -> set[str]:
        return {
            self.normalize_skill(skill)
            for skill in skills
            if isinstance(skill, str) and skill.strip()
        }
