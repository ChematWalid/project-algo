import csv
import statistics
from collections import defaultdict
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import NullFormatter, ScalarFormatter

ROOT = Path(__file__).parent
RESULTS = ROOT / "results" / "benchmark.csv"
PLOTS = ROOT / "plots"

TEXT = "#191919"
SECONDARY_TEXT = "#666666"
GRID = "#e6e6e6"
STYLE = {
    "brute": ("Brute force (loop)", "#257de0", "o"),
    "brute-recursive": ("Brute force (recursive)", "#f47230", "s"),
    "bnb": ("Branch and Bound", "#00b894", "^"),
    "bnb-johnson": ("Branch and Bound from Johnson", "#f2a600", "D"),
    "greedy": ("Greedy", "#ee7fac", "v"),
    "johnson": ("Johnson", "#008a17", "P"),
}
EXACT = ["brute", "brute-recursive", "bnb", "bnb-johnson"]
TREE_SEARCHES = ["brute-recursive", "bnb", "bnb-johnson"]
HEURISTICS = ["greedy", "johnson"]
ALL = EXACT + HEURISTICS
LOG_SCALE_TICKS = [5, 10, 20, 50, 100, 200, 500, 1000]


def load_rows():
    with RESULTS.open() as file:
        return list(csv.DictReader(file))


def group_by_size(rows, algorithm):
    groups = defaultdict(list)
    for row in rows:
        if row["algorithm"] == algorithm:
            groups[int(row["size"])].append(row)
    return groups


def median_when_all_finished(rows, algorithm, column):
    points = []
    for size, runs in sorted(group_by_size(rows, algorithm).items()):
        if all(run["status"] == "ok" for run in runs):
            points.append((size, statistics.median(float(run[column]) for run in runs)))
    return points


def optimum_by_instance(rows):
    optimum = {}
    for row in rows:
        if row["algorithm"] in EXACT and row["status"] == "ok" and row["found"] == "1":
            optimum[(row["size"], row["seed"])] = float(row["points"])
    return optimum


def mean_gap_percent(rows, algorithm, optimum):
    gaps = defaultdict(list)
    for row in rows:
        key = (row["size"], row["seed"])
        if row["algorithm"] != algorithm or key not in optimum or optimum[key] == 0:
            continue
        points = float(row["points"]) if row["found"] == "1" else 0.0
        gaps[int(row["size"])].append(100 * (optimum[key] - points) / optimum[key])
    return [(size, statistics.mean(values)) for size, values in sorted(gaps.items())]


def answer_rate_percent(rows, algorithm):
    points = []
    for size, runs in sorted(group_by_size(rows, algorithm).items()):
        answered = sum(1 for run in runs if run["status"] == "ok" and run["found"] == "1")
        points.append((size, 100 * answered / len(runs)))
    return points


def new_chart(title, subtitle, x_label, y_label):
    figure, axes = plt.subplots(figsize=(9, 5.5), dpi=150)
    style_axes(axes, x_label, y_label)
    figure.suptitle(title, x=0.07, ha="left", fontsize=14, color=TEXT, fontweight="bold")
    figure.text(0.07, 0.905, subtitle, fontsize=10, color=SECONDARY_TEXT)
    return figure, axes


def style_axes(axes, x_label, y_label):
    axes.set_xlabel(x_label, color=SECONDARY_TEXT)
    axes.set_ylabel(y_label, color=SECONDARY_TEXT)
    axes.grid(True, which="major", color=GRID, linewidth=0.8)
    axes.set_axisbelow(True)
    axes.tick_params(colors=SECONDARY_TEXT)
    for side in ("top", "right"):
        axes.spines[side].set_visible(False)
    for side in ("left", "bottom"):
        axes.spines[side].set_color(GRID)


def draw_line(axes, algorithm, points):
    if not points:
        return
    name, color, marker = STYLE[algorithm]
    sizes = [size for size, _ in points]
    values = [value for _, value in points]
    axes.plot(sizes, values, color=color, marker=marker, markersize=6, linewidth=2, label=name,
              markeredgecolor="white", markeredgewidth=1)


def use_log_sizes(axes):
    axes.set_xscale("log")
    axes.set_xticks(LOG_SCALE_TICKS)
    axes.xaxis.set_major_formatter(ScalarFormatter())
    axes.xaxis.set_minor_formatter(NullFormatter())


def save(figure, axes, file_name, legend_place="upper left"):
    axes.legend(frameon=False, fontsize=9, labelcolor=TEXT, loc=legend_place)
    figure.tight_layout(rect=(0, 0, 1, 0.9))
    figure.savefig(PLOTS / file_name, facecolor="white")
    plt.close(figure)


def plot_exact_time(rows):
    figure, axes = new_chart(
        "Exact algorithms: execution time",
        "Median of 5 instances per size. A missing point means a run hit the 10 s limit.",
        "Number of services", "Time per run (ms, log scale)")
    axes.set_yscale("log")
    for algorithm in EXACT:
        draw_line(axes, algorithm, median_when_all_finished(rows, algorithm, "time_ms"))
    save(figure, axes, "1_time_exact.png")


def plot_heuristic_time(rows):
    figure, axes = new_chart(
        "Heuristics: execution time",
        "Median of 5 instances per size.",
        "Number of services (log scale)", "Time per run (ms, log scale)")
    use_log_sizes(axes)
    axes.set_yscale("log")
    for algorithm in HEURISTICS:
        draw_line(axes, algorithm, median_when_all_finished(rows, algorithm, "time_ms"))
    save(figure, axes, "2_time_heuristics.png")


def plot_nodes(rows):
    figure, axes = new_chart(
        "Search tree: nodes visited",
        "Median of 5 instances per size. The full tree has 2^(n+1) - 1 nodes.",
        "Number of services", "Nodes visited (log scale)")
    axes.set_yscale("log")
    for algorithm in TREE_SEARCHES:
        draw_line(axes, algorithm, median_when_all_finished(rows, algorithm, "visited"))
    save(figure, axes, "3_nodes.png")


def plot_quality(rows):
    figure, (gap_axes, rate_axes) = plt.subplots(1, 2, figsize=(12, 5.5), dpi=150)
    figure.suptitle("Heuristics: quality of the answer", x=0.06, ha="left", fontsize=14,
                    color=TEXT, fontweight="bold")
    figure.text(0.06, 0.87, "Left: only instances where an exact algorithm found the optimum "
                "(all of them up to 40 services, 1 of 5 at 50). No answer counts as a 100% gap.\n"
                "Right: from 50 services, the exact algorithms (almost) never finished, so an instance with no answer "
                "may simply have no valid configuration.", fontsize=10, color=SECONDARY_TEXT)
    style_axes(gap_axes, "Number of services", "Average gap to the optimum (%)")
    style_axes(rate_axes, "Number of services (log scale)", "Instances with an answer (%)")
    use_log_sizes(rate_axes)
    rate_axes.set_ylim(0, 105)
    optimum = optimum_by_instance(rows)
    for algorithm in HEURISTICS:
        draw_line(gap_axes, algorithm, mean_gap_percent(rows, algorithm, optimum))
        draw_line(rate_axes, algorithm, answer_rate_percent(rows, algorithm))
    gap_axes.legend(frameon=False, fontsize=9, labelcolor=TEXT, loc="upper left")
    figure.tight_layout(rect=(0, 0, 0.97, 0.86))
    figure.savefig(PLOTS / "4_quality.png", facecolor="white")
    plt.close(figure)


def plot_memory(rows):
    figure, axes = new_chart(
        "Peak memory of the whole process",
        "Median of 5 instances per size. All six lines overlap at about 15 MB.",
        "Number of services (log scale)", "Peak memory (MB)")
    use_log_sizes(axes)
    for algorithm in ALL:
        points = median_when_all_finished(rows, algorithm, "peak_memory_kb")
        draw_line(axes, algorithm, [(size, kb / 1024) for size, kb in points])
    axes.set_ylim(bottom=0)
    save(figure, axes, "5_memory.png", legend_place="lower right")


def main():
    PLOTS.mkdir(exist_ok=True)
    rows = load_rows()
    plot_exact_time(rows)
    plot_heuristic_time(rows)
    plot_nodes(rows)
    plot_quality(rows)
    plot_memory(rows)
    print(f"Wrote 5 plots to {PLOTS}")


if __name__ == "__main__":
    main()
