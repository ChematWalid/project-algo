import csv
import os
import re
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).parent
BENCHMARK = ROOT.parent / "solver" / "build" / "rsd_benchmark"
INSTANCES = ROOT / "instances"
OUTPUT = ROOT / "results" / "benchmark.csv"

EXACT_TIME_LIMIT_SECONDS = 10
HEURISTIC_TIME_LIMIT_SECONDS = 60
LARGEST_SIZE = {
    "brute": 20,
    "brute-recursive": 20,
    "bnb": 50,
    "bnb-johnson": 50,
    "greedy": 1000,
    "johnson": 1000,
}
HEURISTICS = {"greedy", "johnson"}
RESULT_COLUMNS = ["found", "points", "cost", "visited", "pruned_budget", "pruned_rules",
                  "pruned_bound", "time_ms", "runs"]
COLUMNS = ["size", "seed", "algorithm", "status"] + RESULT_COLUMNS + ["peak_memory_kb"]


def list_instances():
    instances = []
    for path in sorted(INSTANCES.glob("n*_seed*.json")):
        size, seed = map(int, re.findall(r"\d+", path.stem))
        instances.append((size, seed, path))
    return instances


def run_once(path, algorithm):
    limit = HEURISTIC_TIME_LIMIT_SECONDS if algorithm in HEURISTICS else EXACT_TIME_LIMIT_SECONDS
    process = subprocess.Popen([BENCHMARK, path, algorithm], stdout=subprocess.PIPE,
                               stderr=subprocess.PIPE, text=True)
    timed_out = threading.Event()

    def stop():
        timed_out.set()
        process.kill()

    timer = threading.Timer(limit, stop)
    timer.start()
    _, exit_status, usage = os.wait4(process.pid, 0)
    timer.cancel()
    process.returncode = os.waitstatus_to_exitcode(exit_status)
    output = process.stdout.read().strip()
    error = process.stderr.read().strip()

    row = {"peak_memory_kb": usage.ru_maxrss}
    if timed_out.is_set():
        row["status"] = "timeout"
    elif process.returncode != 0:
        row["status"] = "error: " + error
    else:
        row["status"] = "ok"
        row.update(zip(RESULT_COLUMNS, output.split(",")))
    return row


def main():
    if not BENCHMARK.exists():
        sys.exit(f"Build the solver first: {BENCHMARK} is missing")
    OUTPUT.parent.mkdir(exist_ok=True)
    stopped_after_size = {}
    with OUTPUT.open("w", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=COLUMNS)
        writer.writeheader()
        for size, seed, path in list_instances():
            for algorithm, largest in LARGEST_SIZE.items():
                if size > largest or size > stopped_after_size.get(algorithm, size):
                    continue
                row = run_once(path, algorithm)
                row.update(size=size, seed=seed, algorithm=algorithm)
                writer.writerow(row)
                file.flush()
                print(f"n={size:4} seed={seed} {algorithm:15} {row['status']:8} "
                      f"{row.get('time_ms', '-')} ms", flush=True)
                if row["status"] == "timeout":
                    stopped_after_size[algorithm] = size


if __name__ == "__main__":
    main()
