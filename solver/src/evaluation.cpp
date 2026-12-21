#include "evaluation.h"

#include <cstddef>

bool isTrue(Literal literal, const Configuration& configuration) {
    const Choice choice = configuration[literal.service];
    if (literal.enabled) {
        return choice == Choice::Enabled;
    }
    return choice == Choice::Disabled;
}

bool isFalse(Literal literal, const Configuration& configuration) {
    const bool isDecided = configuration[literal.service] != Choice::Undecided;
    return isDecided && !isTrue(literal, configuration);
}

bool isSatisfied(const Clause& clause, const Configuration& configuration) {
    for (Literal literal : clause) {
        if (isTrue(literal, configuration)) {
            return true;
        }
    }
    return false;
}

bool isViolated(const Clause& clause, const Configuration& configuration) {
    for (Literal literal : clause) {
        if (!isFalse(literal, configuration)) {
            return false;
        }
    }
    return true;
}

long long totalCost(const Instance& instance, const Configuration& configuration) {
    long long cost = 0;
    for (std::size_t i = 0; i < instance.services.size(); ++i) {
        if (configuration[i] == Choice::Enabled) {
            cost += instance.services[i].cost;
        }
    }
    return cost;
}

long long totalPoints(const Instance& instance, const Configuration& configuration) {
    long long points = 0;
    for (const Wish& wish : instance.wishes) {
        if (isSatisfied(wish.clause, configuration)) {
            points += wish.points;
        }
    }
    return points;
}

bool isValid(const Instance& instance, const Configuration& configuration) {
    for (const Clause& rule : instance.rules) {
        if (!isSatisfied(rule, configuration)) {
            return false;
        }
    }
    return totalCost(instance, configuration) <= instance.budget;
}

bool isComplete(const Configuration& configuration) {
    for (Choice choice : configuration) {
        if (choice == Choice::Undecided) {
            return false;
        }
    }
    return true;
}

Result makeResult(const Instance& instance, const Configuration& configuration) {
    Result result;
    result.found = true;
    result.configuration = configuration;
    result.points = totalPoints(instance, configuration);
    result.cost = totalCost(instance, configuration);
    return result;
}
