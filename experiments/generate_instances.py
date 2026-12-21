import json
import random
from pathlib import Path

SIZES = [5, 10, 15, 20, 25, 30, 35, 40, 50, 100, 200, 300, 400, 500, 750, 1000]
SEEDS = range(1, 6)
BUDGET_SHARE = 0.4
WANTED_SERVICE_SHARE = 0.7
OUTPUT_FOLDER = Path(__file__).parent / "instances"


def requires(rng, names):
    a, b = rng.sample(names, 2)
    return {"if": [a], "then": [b]}


def conflicts(rng, names):
    a, b = rng.sample(names, 2)
    return {"if": [a, b]}


def together_require(rng, names):
    a, b, c = rng.sample(names, 3)
    return {"if": [a, b], "then": [c]}


def at_least_one(rng, names):
    a, b = rng.sample(names, 2)
    return {"then": [a, b]}


RULE_KINDS = [requires, conflicts, together_require, at_least_one]
RULE_WEIGHTS = [55, 30, 10, 5]


def make_rules(rng, names):
    kinds = rng.choices(RULE_KINDS, weights=RULE_WEIGHTS, k=len(names))
    return [kind(rng, names) for kind in kinds]


def make_wishes(rng, names):
    wishes = []
    for name in names:
        if rng.random() < WANTED_SERVICE_SHARE:
            wishes.append({"then": [name], "points": rng.randint(1, 20)})
    for _ in range(len(names) // 3):
        a, b = rng.sample(names, 2)
        wishes.append({"if": [a], "then": [b], "points": rng.randint(1, 10)})
    return wishes


def make_instance(size, seed):
    rng = random.Random(size * 1000 + seed)
    names = [f"S{i}" for i in range(1, size + 1)]
    costs = {name: rng.randint(10, 100) for name in names}
    return {
        "budget": int(sum(costs.values()) * BUDGET_SHARE),
        "services": costs,
        "rules": make_rules(rng, names),
        "wishes": make_wishes(rng, names),
    }


def main():
    OUTPUT_FOLDER.mkdir(exist_ok=True)
    for size in SIZES:
        for seed in SEEDS:
            path = OUTPUT_FOLDER / f"n{size:04d}_seed{seed}.json"
            path.write_text(json.dumps(make_instance(size, seed), indent=1))
    print(f"Wrote {len(SIZES) * len(SEEDS)} instances to {OUTPUT_FOLDER}")


if __name__ == "__main__":
    main()
