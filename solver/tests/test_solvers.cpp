#include <iostream>
#include <random>
#include <string>

#include "branch_and_bound.h"
#include "brute_force.h"
#include "check.h"
#include "evaluation.h"
#include "instance_parser.h"
#include "tests.h"
#include "worked_example.h"

namespace {

void testWorkedExample() {
    const Instance instance = parseInstance(kWorkedExample);
    const Configuration optimum = {Choice::Disabled, Choice::Disabled, Choice::Enabled,
                                   Choice::Enabled};

    const Result brute = solveBruteForce(instance);
    check(brute.found && brute.points == 13 && brute.cost == 105, "brute force finds 13 points");
    check(brute.configuration == optimum, "brute force enables IDS and Backup");
    check(brute.counters.visited == 16, "brute force tries 16 configurations");

    const Result recursive = solveBruteForceRecursive(instance);
    check(recursive.found && recursive.points == 13 && recursive.cost == 105,
          "recursive brute force finds 13 points");
    check(recursive.configuration == optimum, "recursive brute force enables IDS and Backup");
    check(recursive.counters.visited == 31, "recursive brute force visits 31 nodes");

    const Result exact = solveBranchAndBound(instance);
    check(exact.found && exact.points == 13 && exact.cost == 105, "B&B finds 13 points");
    check(exact.configuration == optimum, "B&B enables IDS and Backup");
    check(exact.counters.visited == 17, "B&B visits 17 nodes");
    check(exact.counters.prunedByBudget == 2, "B&B prunes 2 nodes by budget");
    check(exact.counters.prunedByRules == 1, "B&B prunes 1 node by rules");
    check(exact.counters.prunedByBound == 4, "B&B prunes 4 nodes by bound");
}

int randomNumber(std::mt19937& random, int minimum, int maximum) {
    return std::uniform_int_distribution<int>(minimum, maximum)(random);
}

Clause randomClause(std::mt19937& random, int serviceCount) {
    Clause clause;
    const int length = randomNumber(random, 1, 3);
    for (int i = 0; i < length; ++i) {
        const int service = randomNumber(random, 0, serviceCount - 1);
        const bool enabled = randomNumber(random, 0, 1) == 1;
        clause.push_back({service, enabled});
    }
    return clause;
}

Instance randomInstance(std::mt19937& random) {
    Instance instance;
    const int serviceCount = randomNumber(random, 1, 10);
    int costSum = 0;
    for (int i = 1; i <= serviceCount; ++i) {
        const int cost = randomNumber(random, 0, 19);
        instance.services.push_back({"S" + std::to_string(i), cost});
        costSum += cost;
    }
    instance.budget = randomNumber(random, 0, costSum);

    const int ruleCount = randomNumber(random, 0, 15);
    for (int i = 0; i < ruleCount; ++i) {
        instance.rules.push_back(randomClause(random, serviceCount));
    }
    const int wishCount = randomNumber(random, 0, 10);
    for (int i = 0; i < wishCount; ++i) {
        const Clause clause = randomClause(random, serviceCount);
        instance.wishes.push_back({clause, randomNumber(random, 1, 20)});
    }
    return instance;
}

void checkResultIsHonest(const Instance& instance, const Result& result,
                         const std::string& label) {
    check(isValid(instance, result.configuration), label + ": valid configuration");
    check(totalPoints(instance, result.configuration) == result.points, label + ": points");
    check(totalCost(instance, result.configuration) == result.cost, label + ": cost");
}

void testExactSolversAgree() {
    constexpr int kInstanceCount = 5000;
    std::mt19937 random(2026);
    int solvable = 0;
    for (int i = 0; i < kInstanceCount; ++i) {
        const Instance instance = randomInstance(random);
        const Result brute = solveBruteForce(instance);
        const Result recursive = solveBruteForceRecursive(instance);
        const Result exact = solveBranchAndBound(instance);
        const std::string label = "random instance " + std::to_string(i);
        check(brute.found == recursive.found, label + ": same feasibility, recursive");
        check(brute.found == exact.found, label + ": same feasibility, B&B");
        if (brute.found && recursive.found && exact.found) {
            ++solvable;
            check(brute.points == recursive.points, label + ": same optimum, recursive");
            check(brute.points == exact.points, label + ": same optimum, B&B");
            checkResultIsHonest(instance, recursive, label);
            checkResultIsHonest(instance, exact, label);
        }
    }
    check(solvable > 0 && solvable < kInstanceCount, "random instances cover both outcomes");
    std::cout << "Random instances: " << solvable << " of " << kInstanceCount
              << " have a valid configuration\n";
}

}

void testSolvers() {
    testWorkedExample();
    testExactSolversAgree();
}
