from functools import lru_cache
import os

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


@lru_cache(maxsize=1)
def _load_sentence_transformer():
    if os.getenv("MIGRATION_USE_LOCAL_BGE") != "1":
        return None

    try:
        from sentence_transformers import SentenceTransformer

        return SentenceTransformer("BAAI/bge-large-en-v1.5", local_files_only=True)
    except Exception:
        return None


def semantic_similarity(left: str, right: str) -> float:
    model = _load_sentence_transformer()
    if model is not None:
        vectors = model.encode([left, right], normalize_embeddings=True)
        return round(float(np.dot(vectors[0], vectors[1])), 4)

    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4))
    matrix = vectorizer.fit_transform([left.lower(), right.lower()])
    return round(float(cosine_similarity(matrix[0], matrix[1])[0][0]), 4)
