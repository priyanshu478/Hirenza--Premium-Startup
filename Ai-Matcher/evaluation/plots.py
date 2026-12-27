
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np


OUTPUT_DIR = Path(__file__).resolve().parent / "research_outputs"
PLOTS_DIR = OUTPUT_DIR / "plots"


def prepare_output_directories():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    PLOTS_DIR.mkdir(parents=True, exist_ok=True)


def export_csv(filename, rows):
    import csv

    if not rows:
        print(f"Skipped empty CSV: {filename}")
        return

    path = OUTPUT_DIR / filename

    fieldnames = list(dict.fromkeys(
        key for row in rows for key in row
    ))

    with path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print(f"CSV exported: {path}")


def save_plot(filename):
    path = PLOTS_DIR / filename

    plt.tight_layout()
    plt.savefig(path, dpi=300, bbox_inches="tight")
    plt.close()

    print(f"Graph generated: {path}")


# --------------------------------------------------
# 1. NDCG@3 Comparison
# --------------------------------------------------

def plot_ndcg_comparison(aggregate_results):

    if not aggregate_results:
        return

    methods = [row["method"] for row in aggregate_results]
    scores = [float(row["ndcg"]) for row in aggregate_results]

    plt.figure(figsize=(13, 7))

    bars = plt.bar(methods, scores, width=0.65)

    plt.title(
        "NDCG@3 Comparison Across Ranking Methods",
        fontsize=15,
        pad=15
    )
    plt.xlabel("Ranking Method")
    plt.ylabel("NDCG@3 Score")

    plt.ylim(0, 1.08)
    plt.xticks(rotation=25, ha="right")

    plt.grid(axis="y", alpha=0.25)
    plt.gca().set_axisbelow(True)

    for bar, score in zip(bars, scores):
        plt.text(
            bar.get_x() + bar.get_width() / 2,
            bar.get_height() + 0.015,
            f"{score:.3f}",
            ha="center",
            va="bottom",
            fontsize=10
        )

    save_plot("01_ndcg_comparison.png")


# --------------------------------------------------
# 2. Precision@3 and Recall@3 Comparison
# --------------------------------------------------

def plot_precision_recall(aggregate_results):

    if not aggregate_results:
        return

    methods = [row["method"] for row in aggregate_results]

    precision = [
        float(row["precision"])
        for row in aggregate_results
    ]

    recall = [
        float(row["recall"])
        for row in aggregate_results
    ]

    x = np.arange(len(methods))
    width = 0.36

    plt.figure(figsize=(13, 7))

    plt.bar(
        x - width / 2,
        precision,
        width,
        label="Precision@3"
    )

    plt.bar(
        x + width / 2,
        recall,
        width,
        label="Recall@3"
    )

    plt.title(
        "Precision@3 and Recall@3 Comparison",
        fontsize=15,
        pad=15
    )

    plt.xlabel("Ranking Method")
    plt.ylabel("Evaluation Score")

    plt.xticks(x, methods, rotation=25, ha="right")
    plt.ylim(0, 1.08)

    plt.grid(axis="y", alpha=0.25)
    plt.gca().set_axisbelow(True)

    plt.legend()

    save_plot("02_precision_recall.png")


# --------------------------------------------------
# 3. Warm Inference Latency Comparison
# --------------------------------------------------

def plot_latency(aggregate_results):

    if not aggregate_results:
        return

    methods = [row["method"] for row in aggregate_results]

    latency = [
        float(row["warm_avg_ms"])
        for row in aggregate_results
    ]

    if any(value <= 0 for value in latency):
        raise ValueError(
            "Latency values must be positive for logarithmic plotting."
        )

    plt.figure(figsize=(13, 7))

    bars = plt.bar(methods, latency, width=0.65)

    plt.yscale("log")

    plt.title(
        "Average Warm Inference Latency (Logarithmic Scale)",
        fontsize=15,
        pad=15
    )

    plt.xlabel("Ranking Method")
    plt.ylabel("Latency (milliseconds, log scale)")

    plt.xticks(rotation=25, ha="right")

    plt.grid(axis="y", which="both", alpha=0.25)
    plt.gca().set_axisbelow(True)

    for bar, value in zip(bars, latency):

        plt.text(
            bar.get_x() + bar.get_width() / 2,
            value * 1.15,
            f"{value:.2f} ms",
            ha="center",
            va="bottom",
            fontsize=9
        )

    save_plot("03_latency_comparison.png")


# --------------------------------------------------
# 4. Hybrid Weight Sensitivity Analysis
# --------------------------------------------------

def plot_weight_sensitivity(weight_results):

    if not weight_results:
        return

    weights = sorted({
        float(row["structured_weight"])
        for row in weight_results
    })

    metric_names = {
        "Precision@3": "precision",
        "Recall@3": "recall",
        "NDCG@3": "ndcg"
    }

    plt.figure(figsize=(11, 7))

    for label, key in metric_names.items():

        averages = []

        for weight in weights:

            matching = [
                float(row[key])
                for row in weight_results
                if float(row["structured_weight"]) == weight
            ]

            averages.append(
                sum(matching) / len(matching)
                if matching else 0
            )

        plt.plot(
            weights,
            averages,
            marker="o",
            linewidth=2,
            markersize=6,
            label=label
        )

    plt.title(
        "Hybrid Weight Sensitivity Analysis",
        fontsize=15,
        pad=15
    )

    plt.xlabel("Structured Weight")
    plt.ylabel("Evaluation Score")

    plt.xticks(weights)
    plt.ylim(0, 1.05)

    plt.grid(True, alpha=0.3)

    plt.legend()

    plt.text(
        0.5,
        -0.19,
        "Semantic Weight = 1 - Structured Weight",
        transform=plt.gca().transAxes,
        ha="center",
        fontsize=10
    )

    save_plot("04_hybrid_weight_sensitivity.png")


# --------------------------------------------------
# 5. Per-Job NDCG@3 Heatmap
# --------------------------------------------------

def plot_job_ndcg_heatmap(job_results):

    if not job_results:
        return

    jobs = list(dict.fromkeys(
        row["job_id"] for row in job_results
    ))

    methods = list(dict.fromkeys(
        row["method"] for row in job_results
    ))

    matrix = [
        [float("nan") for _ in jobs]
        for _ in methods
    ]

    method_indices = {
        method: index
        for index, method in enumerate(methods)
    }

    job_indices = {
        job: index
        for index, job in enumerate(jobs)
    }

    for row in job_results:

        method_index = method_indices[row["method"]]
        job_index = job_indices[row["job_id"]]

        matrix[method_index][job_index] = float(row["ndcg"])

    matrix = np.array(matrix, dtype=float)

    plt.figure(figsize=(14, 7))

    heatmap = plt.imshow(
        matrix,
        aspect="auto",
        interpolation="nearest",
        vmin=0,
        vmax=1,
        cmap="viridis"
    )

    plt.colorbar(
        heatmap,
        label="NDCG@3"
    )

    plt.xticks(
        range(len(jobs)),
        jobs
    )

    plt.yticks(
        range(len(methods)),
        methods
    )

    plt.title(
        "Per-Job NDCG@3 Performance Heatmap",
        fontsize=15,
        pad=15
    )

    plt.xlabel("Job ID")
    plt.ylabel("Ranking Method")

    for i in range(len(methods)):
        for j in range(len(jobs)):

            value = matrix[i][j]

            if not np.isnan(value):
                plt.text(
                    j,
                    i,
                    f"{value:.2f}",
                    ha="center",
                    va="center",
                    fontsize=9,
                    color="black" if value > 0.65 else "white"
                )

    save_plot("05_per_job_ndcg_heatmap.png")


# --------------------------------------------------
# Main Research Output Generator
# --------------------------------------------------

def generate_research_outputs(
    aggregate_results,
    job_results,
    weight_results
):

    prepare_output_directories()

    print("\n" + "=" * 80)
    print("GENERATING RESEARCH OUTPUTS")
    print("=" * 80)

    export_csv(
        "aggregate_results.csv",
        aggregate_results
    )

    export_csv(
        "per_job_results.csv",
        job_results
    )

    export_csv(
        "hybrid_weight_sensitivity.csv",
        weight_results
    )

    plot_ndcg_comparison(aggregate_results)

    plot_precision_recall(aggregate_results)

    plot_latency(aggregate_results)

    plot_weight_sensitivity(weight_results)

    plot_job_ndcg_heatmap(job_results)

    print("\nAll research outputs generated successfully.")
    print(f"Output directory: {OUTPUT_DIR}")
