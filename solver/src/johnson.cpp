#include "johnson.h"

#include <cstddef>
#include <limits>

#include "evaluation.h"
#include "propagation.h"

namespace {

double chanceOfBeingSatisfied(const Clause& clause, const Configuration& configuration) {
    if (isSatisfied(clause, configuration)) {
        return 1;
    }
    double chanceOfFailing = 1;
    for (Literal literal : clause) {
        if (configuration[literal.service] == Choice::Undecided) {
            chanceOfFailing /= 2;
        }
    }
    return 1 - chanceOfFailing;
}

double expectedPoints(const Instance& instance, const Configuration& configuration) {
    double points = 0;
    for (const Wish& wish : instance.wishes) {
        points += static_cast<double>(wish.points) *
                  chanceOfBeingSatisfied(wish.clause, configuration);
    }
    return points;
}

struct Outcome {
    bool possible = false;
    Configuration configuration;
};

Outcome tryChoice(const Instance& instance, Literal choice, const Configuration& configuration) {
    Outcome outcome;
    outcome.configuration = configuration;
    outcome.possible = applyChoice(instance, choice, outcome.configuration);
    return outcome;
}

double profitOfEnabling(const Instance& instance, const Configuration& enabled,
                        const Configuration& disabled) {
    const double extraPoints =
        expectedPoints(instance, enabled) - expectedPoints(instance, disabled);
    const long long extraCost = totalCost(instance, enabled) - totalCost(instance, disabled);
    if (extraPoints <= 0) {
        return extraPoints;
    }
    if (extraCost <= 0) {
        return std::numeric_limits<double>::infinity();
    }
    return extraPoints / static_cast<double>(extraCost);
}

struct Decision {
    bool found = false;
    double profit = 0;
    Configuration configuration;
};

Decision chooseNextDecision(const Instance& instance, const Configuration& configuration) {
    Decision best;
    for (std::size_t i = 0; i < configuration.size(); ++i) {
        if (configuration[i] != Choice::Undecided) {
            continue;
        }
        const int service = static_cast<int>(i);
        const Outcome enabled = tryChoice(instance, {service, true}, configuration);
        const Outcome disabled = tryChoice(instance, {service, false}, configuration);
        if (!enabled.possible && !disabled.possible) {
            return {};
        }
        if (!enabled.possible) {
            return {true, 0, disabled.configuration};
        }
        if (!disabled.possible) {
            return {true, 0, enabled.configuration};
        }
        const double profit =
            profitOfEnabling(instance, enabled.configuration, disabled.configuration);
        if (!best.found || profit > best.profit) {
            best.found = true;
            best.profit = profit;
            best.configuration = profit > 0 ? enabled.configuration : disabled.configuration;
        }
    }
    return best;
}

}

Result solveJohnson(const Instance& instance) {
    Configuration configuration(instance.services.size(), Choice::Undecided);
    if (!applyForcedChoices(instance, configuration)) {
        return {};
    }
    while (!isComplete(configuration)) {
        const Decision decision = chooseNextDecision(instance, configuration);
        if (!decision.found) {
            return {};
        }
        configuration = decision.configuration;
    }
    return makeResult(instance, configuration);
}
