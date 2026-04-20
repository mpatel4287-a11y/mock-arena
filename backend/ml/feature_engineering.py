import numpy as np


def extract_session_features(session, answers, questions_dict):
    """
    session: ExamSession object
    answers: list of Answer objects
    questions_dict: dict {question_id: Question}
    """

    if not answers:
        return None

    total_questions = len(answers)
    total_correct = sum(1 for a in answers if a.is_correct)

    accuracy = total_correct / total_questions

    response_times = [a.response_time for a in answers]
    avg_response_time = np.mean(response_times)
    std_response_time = np.std(response_times)

    weighted_score = 0
    difficulty_score = 0

    for a in answers:
        question = questions_dict.get(a.question_id)
        if question:
            weighted_score += question.weight if a.is_correct else 0
            difficulty_score += question.weight

    if difficulty_score > 0:
        weighted_accuracy = weighted_score / difficulty_score
    else:
        weighted_accuracy = 0

    features = {
        "accuracy": accuracy,
        "avg_response_time": avg_response_time,
        "std_response_time": std_response_time,
        "total_questions": total_questions,
        "weighted_accuracy": weighted_accuracy
    }

    return features