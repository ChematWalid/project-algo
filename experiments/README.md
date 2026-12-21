# Experiments

Each script does one step. Run them from the project folder.

1. Build the solver:

   ```bash
   cmake -S solver -B solver/build && cmake --build solver/build
   ```

2. Generate the instances (already in `instances/`, so this step is optional). The same seeds always give the same files:

   ```bash
   python3 experiments/generate_instances.py
   ```

3. Run every algorithm on every instance and save `results/benchmark.csv`. It takes about 20 minutes:

   ```bash
   python3 experiments/run_benchmarks.py
   ```

4. Draw the plots into `plots/`. This needs matplotlib:

   ```bash
   python3 -m venv experiments/.venv && experiments/.venv/bin/pip install -r experiments/requirements.txt
   experiments/.venv/bin/python experiments/plot_results.py
   ```

## What is measured

- **Instances:** 5 per size, from 5 to 1000 services. Each has one rule per service (55% "A requires B", 30% "A and B can't be together", 10% "A and B together require C", 5% "at least one of A, B"), a budget of 40% of the total cost, and wishes on about 70% of the services.
- **Time:** measured inside the program around the solver only. Fast runs are repeated until 50 ms have passed and averaged.
- **Memory:** peak memory of the whole process, including reading the JSON file.
- **Limits:** 10 s per run for the exact algorithms and 60 s for the heuristics. After a time-out, larger sizes are skipped for that algorithm. Brute force only runs up to 20 services.
