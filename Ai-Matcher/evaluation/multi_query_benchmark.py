
import time

from core.scorer import ExplainableMatcher

from evaluation.benchmark import (
    baseline_b1_exact_keyword,
    baseline_b2_unweighted_normalized,
    baseline_b4_tfidf,
    baseline_b5_sentence_transformer,
    baseline_b6_hybrid,
    get_hybrid_components,
    rank_hybrid_from_components,
    precision_at_k,
    recall_at_k,
    ndcg_at_k,
    mean_reciprocal_rank
)

from evaluation.multi_job_dataset import (
    JOBS,
    CANDIDATES,
    RELEVANCE
)

from evaluation.plots import generate_research_outputs


# --------------------------------------------------
# Benchmark Configuration
# --------------------------------------------------

WARMUP_RUNS = 1
BENCHMARK_RUNS = 5

SHOW_DIAGNOSTICS = False

HYBRID_WEIGHTS = [
    round(i / 10, 1)
    for i in range(11)
]

DATASET_TYPE = "synthetic_manually_labeled"


# --------------------------------------------------
# Dataset Validation
# --------------------------------------------------

def validate_dataset():

    if not JOBS:
        raise ValueError("No jobs found in dataset.")

    if not CANDIDATES:
        raise ValueError("No candidates found in dataset.")

    candidate_ids = [
        candidate["id"]
        for candidate in CANDIDATES
    ]

    if len(candidate_ids) != len(set(candidate_ids)):
        raise ValueError("Duplicate candidate IDs found.")

    candidate_id_set = set(candidate_ids)

    for job in JOBS:

        job_id = job["id"]

        if job_id not in RELEVANCE:
            raise ValueError(
                f"Missing relevance labels for {job_id}"
            )

        relevance_map = RELEVANCE[job_id]

        if set(relevance_map) != candidate_id_set:
            raise ValueError(
                f"Relevance labels do not match candidates for {job_id}"
            )

        if not all(
            isinstance(value, int) and 0 <= value <= 3
            for value in relevance_map.values()
        ):
            raise ValueError(
                f"Invalid relevance grades for {job_id}"
            )

    print(
        f"Dataset validated: {len(JOBS)} jobs, "
        f"{len(CANDIDATES)} candidates, "
        f"{len(JOBS) * len(CANDIDATES)} evaluation pairs."
    )


# --------------------------------------------------
# Ranking Methods
# --------------------------------------------------

def get_methods(candidates, job):

    matcher_b3 = ExplainableMatcher()

    matcher_ablation = ExplainableMatcher(
        weights={
            "skill": 1.0,
            "exp": 0.0,
            "edu": 0.0,
            "loc": 0.0,
            "pref": 0.0
        }
    )

    return {

        "B1 Exact Keyword": lambda:
            baseline_b1_exact_keyword(candidates, job),

        "B2 Normalized": lambda:
            baseline_b2_unweighted_normalized(candidates, job),

        "Ablation Skill-Only": lambda: [
            result["candidate_id"]
            for result in matcher_ablation.rank_candidates_for_job(
                candidates, job
            )
        ],

        "B3 Multi-Factor": lambda: [
            result["candidate_id"]
            for result in matcher_b3.rank_candidates_for_job(
                candidates, job
            )
        ],

        "B4 TF-IDF": lambda:
            baseline_b4_tfidf(candidates, job),

        "B5 Lightweight Semantic (TF-IDF)": lambda:
            baseline_b5_sentence_transformer(candidates, job),

        "B6 Hybrid (0.8/0.2)": lambda:
            baseline_b6_hybrid(
                candidates,
                job,
                structured_weight=0.8
            )
    }


# --------------------------------------------------
# Ranking Validation
# --------------------------------------------------

def validate_ranking(ranked_ids, candidates):

    expected_ids = {
        candidate["id"]
        for candidate in candidates
    }

    if len(ranked_ids) != len(set(ranked_ids)):
        raise ValueError("Ranking contains duplicate candidate IDs.")

    if set(ranked_ids) != expected_ids:
        raise ValueError(
            "Ranking does not contain exactly the expected candidates."
        )


# --------------------------------------------------
# Candidate-Level Diagnostics
# --------------------------------------------------

def print_ranking_diagnostics(results, relevance_map, k=3):

    print("\n" + "-" * 100)
    print("CANDIDATE-LEVEL RANKING DIAGNOSTICS")
    print("-" * 100)

    for name, ranked_ids in results.items():

        print(f"\n{name}")

        print(
            f"{'Rank':<8}"
            f"{'Candidate':<15}"
            f"{'Relevance':<12}"
            f"{'Label'}"
        )

        print("-" * 60)

        for rank, candidate_id in enumerate(ranked_ids, start=1):

            relevance = relevance_map.get(candidate_id, 0)

            if relevance == 3:
                label = "Highly Relevant"
            elif relevance == 2:
                label = "Relevant"
            elif relevance == 1:
                label = "Weakly Relevant"
            else:
                label = "Irrelevant"

            marker = " <-- TOP K" if rank <= k else ""

            print(
                f"{rank:<8}"
                f"{candidate_id:<15}"
                f"{relevance:<12}"
                f"{label}{marker}"
            )


# --------------------------------------------------
# Metric Calculation
# --------------------------------------------------

def calculate_metrics(ranked_ids, relevance_map, k):

    return {
        "precision": precision_at_k(
            ranked_ids, relevance_map, k
        ),

        "recall": recall_at_k(
            ranked_ids, relevance_map, k
        ),

        "ndcg": ndcg_at_k(
            ranked_ids, relevance_map, k
        ),

        "mrr": mean_reciprocal_rank(
            ranked_ids, relevance_map
        )
    }


# --------------------------------------------------
# Hybrid Weight Sensitivity Experiment
# --------------------------------------------------

def run_hybrid_weight_experiment(job, relevance_map, k=3):

    print("\n" + "=" * 100)
    print(
        f"HYBRID WEIGHT SENSITIVITY: "
        f"{job['id']} - {job['title']}"
    )
    print("=" * 100)

    structured_scores, semantic_scores = (
        get_hybrid_components(CANDIDATES, job)
    )

    results = {}

    for weight in HYBRID_WEIGHTS:

        ranked_ids = rank_hybrid_from_components(
            structured_scores,
            semantic_scores,
            structured_weight=weight
        )

        validate_ranking(ranked_ids, CANDIDATES)

        metrics = calculate_metrics(
            ranked_ids,
            relevance_map,
            k
        )

        results[weight] = metrics

        print(
            f"Structured: {weight:.1f} | "
            f"Semantic: {1.0 - weight:.1f} | "
            f"P@{k}: {metrics['precision']:.4f} | "
            f"Recall@{k}: {metrics['recall']:.4f} | "
            f"NDCG@{k}: {metrics['ndcg']:.4f}"
        )

    return results


# --------------------------------------------------
# Aggregate Results
# --------------------------------------------------

def calculate_aggregate_results(aggregate, k):

    aggregate_results = []

    for name, records in aggregate.items():

        count = len(records)

        avg = {
            metric: sum(
                record[metric] for record in records
            ) / count

            for metric in (
                "precision",
                "recall",
                "ndcg",
                "mrr",
                "latency",
                "first_call"
            )
        }

        aggregate_results.append({
            "method": name,
            "k": k,
            "precision": avg["precision"],
            "recall": avg["recall"],
            "ndcg": avg["ndcg"],
            "mrr": avg["mrr"],
            "warm_avg_ms": avg["latency"],
            "first_call_ms": avg["first_call"],
            "jobs_count": count,
            "dataset_type": DATASET_TYPE
        })

    return aggregate_results


# --------------------------------------------------
# Weight Aggregate Results
# --------------------------------------------------

def calculate_weight_aggregate_results(
    weight_aggregate,
    k
):

    weight_results = []

    for weight, records in weight_aggregate.items():

        count = len(records)

        avg_precision = sum(
            record["precision"] for record in records
        ) / count

        avg_recall = sum(
            record["recall"] for record in records
        ) / count

        avg_ndcg = sum(
            record["ndcg"] for record in records
        ) / count

        weight_results.append({
            "structured_weight": weight,
            "semantic_weight": round(1.0 - weight, 1),
            "precision": avg_precision,
            "recall": avg_recall,
            "ndcg": avg_ndcg,
            "jobs_count": count,
            "k": k,
            "dataset_type": DATASET_TYPE
        })

    return weight_results


# --------------------------------------------------
# Multi-Query Benchmark
# --------------------------------------------------

def run_multi_query_benchmark(k=3):

    validate_dataset()

    aggregate = {}

    weight_aggregate = {
        weight: []
        for weight in HYBRID_WEIGHTS
    }

    job_results = []

    # ----------------------------------------------
    # Evaluate Every Job
    # ----------------------------------------------

    for job in JOBS:

        job_id = job["id"]
        relevance_map = RELEVANCE[job_id]

        print("\n" + "=" * 110)
        print(f"Evaluating: {job_id} - {job['title']}")
        print("=" * 110)

        methods = get_methods(CANDIDATES, job)

        ranking_results = {}

        # ------------------------------------------
        # Execute and Evaluate Methods
        # ------------------------------------------

        for name, method in methods.items():

            start = time.perf_counter()

            first_ranked_ids = method()

            first_call_ms = (
                time.perf_counter() - start
            ) * 1000

            validate_ranking(
                first_ranked_ids,
                CANDIDATES
            )

            # Warm-up

            for _ in range(WARMUP_RUNS):
                method()

            # Repeated warm measurements

            warm_times = []
            ranked_ids = first_ranked_ids

            for _ in range(BENCHMARK_RUNS):

                start = time.perf_counter()

                ranked_ids = method()

                elapsed_ms = (
                    time.perf_counter() - start
                ) * 1000

                warm_times.append(elapsed_ms)

            avg_warm_ms = (
                sum(warm_times) / len(warm_times)
            )

            validate_ranking(
                ranked_ids,
                CANDIDATES
            )

            ranking_results[name] = ranked_ids

            metrics = calculate_metrics(
                ranked_ids,
                relevance_map,
                k
            )

            metrics["latency"] = avg_warm_ms
            metrics["first_call"] = first_call_ms

            aggregate.setdefault(name, []).append(metrics)

            # Store per-job results for CSV

            job_results.append({
                "job_id": job_id,
                "job_title": job["title"],
                "method": name,
                "k": k,
                "precision": metrics["precision"],
                "recall": metrics["recall"],
                "ndcg": metrics["ndcg"],
                "mrr": metrics["mrr"],
                "warm_avg_ms": avg_warm_ms,
                "first_call_ms": first_call_ms,
                "dataset_type": DATASET_TYPE
            })

            print(
                f"{name:<28} | "
                f"P@{k}: {metrics['precision']:.4f} | "
                f"R@{k}: {metrics['recall']:.4f} | "
                f"NDCG: {metrics['ndcg']:.4f} | "
                f"MRR: {metrics['mrr']:.4f} | "
                f"Warm Avg: {avg_warm_ms:.3f} ms | "
                f"First Call: {first_call_ms:.3f} ms"
            )

        # ------------------------------------------
        # Optional Diagnostics
        # ------------------------------------------

        if SHOW_DIAGNOSTICS:

            print_ranking_diagnostics(
                ranking_results,
                relevance_map,
                k
            )

        # ------------------------------------------
        # Hybrid Weight Experiment
        # ------------------------------------------

        weight_results = run_hybrid_weight_experiment(
            job,
            relevance_map,
            k
        )

        for weight, metrics in weight_results.items():

            weight_aggregate[weight].append(metrics)

    # ----------------------------------------------
    # Aggregate Results
    # ----------------------------------------------

    aggregate_results = calculate_aggregate_results(
        aggregate,
        k
    )

    print("\n" + "=" * 115)
    print("AVERAGE RESULTS ACROSS ALL JOBS")
    print("=" * 115)

    print(
        f"{'Method':<28} | "
        f"{'P@' + str(k):<8} | "
        f"{'Recall@' + str(k):<8} | "
        f"{'NDCG@' + str(k):<8} | "
        f"{'MRR':<8} | "
        f"{'Warm Avg(ms)':<13} | "
        f"{'First Call(ms)':<14}"
    )

    print("-" * 120)

    for row in aggregate_results:

        print(
            f"{row['method']:<28} | "
            f"{row['precision']:<8.4f} | "
            f"{row['recall']:<8.4f} | "
            f"{row['ndcg']:<8.4f} | "
            f"{row['mrr']:<8.4f} | "
            f"{row['warm_avg_ms']:<13.3f} | "
            f"{row['first_call_ms']:<14.3f}"
        )

    # ----------------------------------------------
    # Hybrid Weight Aggregate Results
    # ----------------------------------------------

    weight_results = calculate_weight_aggregate_results(
        weight_aggregate,
        k
    )

    print("\n" + "=" * 100)
    print("AVERAGE HYBRID WEIGHT SENSITIVITY RESULTS")
    print("=" * 100)

    print(
        f"{'Structured':<13} | "
        f"{'Semantic':<10} | "
        f"{'P@' + str(k):<8} | "
        f"{'Recall@' + str(k):<10} | "
        f"{'NDCG@' + str(k):<8}"
    )

    print("-" * 75)

    best_weight = None
    best_ndcg = -1.0

    for row in weight_results:

        weight = row["structured_weight"]

        print(
            f"{weight:<13.1f} | "
            f"{row['semantic_weight']:<10.1f} | "
            f"{row['precision']:<8.4f} | "
            f"{row['recall']:<10.4f} | "
            f"{row['ndcg']:<8.4f}"
        )

        if row["ndcg"] > best_ndcg:
            best_ndcg = row["ndcg"]
            best_weight = weight

    print("\nBest exploratory weight by average NDCG:")

    print(
        f"Structured = {best_weight:.1f}, "
        f"Semantic = {1.0 - best_weight:.1f}, "
        f"Average NDCG@{k} = {best_ndcg:.4f}"
    )

    print(
        "\nNote: Weight selection uses the same synthetic evaluation "
        "dataset. Independent validation is required before treating "
        "this weight as a final model configuration."
    )

    # ----------------------------------------------
    # Export CSV and Generate Research Graphs
    # ----------------------------------------------

    generate_research_outputs(
        aggregate_results,
        job_results,
        weight_results
    )

    print("\nBenchmark and research output generation completed.")

    return {
        "aggregate_results": aggregate_results,
        "job_results": job_results,
        "weight_results": weight_results
    }


# --------------------------------------------------
# Main
# --------------------------------------------------

if __name__ == "__main__":

    run_multi_query_benchmark(k=3)
