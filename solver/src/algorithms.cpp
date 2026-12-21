#include "algorithms.h"

#include <stdexcept>

#include "branch_and_bound.h"
#include "brute_force.h"
#include "greedy.h"
#include "johnson.h"

const std::map<std::string, Algorithm>& algorithmsByName() {
    static const std::map<std::string, Algorithm> algorithms = {
        {"brute", solveBruteForce},
        {"brute-recursive", solveBruteForceRecursive},
        {"bnb", solveBranchAndBound},
        {"bnb-johnson", solveBranchAndBoundFromJohnson},
        {"greedy", solveGreedy},
        {"johnson", solveJohnson},
    };
    return algorithms;
}

std::string algorithmNames() {
    std::string names;
    for (const auto& entry : algorithmsByName()) {
        names += (names.empty() ? "" : "|") + entry.first;
    }
    return names;
}

Algorithm findAlgorithm(const std::string& name) {
    const auto found = algorithmsByName().find(name);
    if (found == algorithmsByName().end()) {
        throw std::invalid_argument("Unknown algorithm \"" + name + "\" (use " +
                                    algorithmNames() + ")");
    }
    return found->second;
}
