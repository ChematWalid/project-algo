#include <chrono>
#include <exception>
#include <string>

#include <emscripten/bind.h>

#include "algorithms.h"
#include "branch_and_bound.h"
#include "instance_parser.h"
#include "result_json.h"

namespace {

using Clock = std::chrono::steady_clock;

Result runAlgorithm(const Instance& instance, const std::string& algorithm, bool withTree,
                    SearchTree& tree) {
    const bool isBranchAndBound = algorithm == "bnb" || algorithm == "bnb-johnson";
    if (withTree && isBranchAndBound) {
        return solveBranchAndBoundWithTree(instance, algorithm == "bnb-johnson", tree);
    }
    return findAlgorithm(algorithm)(instance);
}

std::string solve(const std::string& instanceJson, const std::string& algorithm, bool withTree) {
    try {
        const Instance instance = parseInstance(instanceJson);
        SearchTree tree;
        const Clock::time_point start = Clock::now();
        const Result result = runAlgorithm(instance, algorithm, withTree, tree);
        const std::chrono::duration<double, std::milli> elapsed = Clock::now() - start;
        return resultToJson(instance, result, elapsed.count(), tree);
    } catch (const std::exception& error) {
        return errorToJson(error.what());
    }
}

}

EMSCRIPTEN_BINDINGS(rsd_solver) {
    emscripten::function("solve", &solve);
}
