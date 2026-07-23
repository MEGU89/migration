def weighted_score(scores: dict[str, float], weights: dict[str, float]) -> float:
    total_weight = sum(weights.values())
    if total_weight == 0:
        return 0
    score = sum(scores[key] * weights.get(key, 0) for key in scores)
    return round(score / total_weight, 4)


def confidence_status(score: float) -> str:
    if score >= 0.85:
        return "Suggested"
    if score >= 0.65:
        return "Review"
    return "Low Confidence"
