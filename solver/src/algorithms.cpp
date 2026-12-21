#include "algorithms.h"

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
