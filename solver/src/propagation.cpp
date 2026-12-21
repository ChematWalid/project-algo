#include "propagation.h"

#include "evaluation.h"

namespace {

Clause undecidedLiterals(const Clause& clause, const Configuration& configuration) {
    Clause undecided;
    for (Literal literal : clause) {
        if (configuration[literal.service] == Choice::Undecided) {
            undecided.push_back(literal);
        }
    }
    return undecided;
}

void makeTrue(Literal literal, Configuration& configuration) {
    configuration[literal.service] = literal.enabled ? Choice::Enabled : Choice::Disabled;
}

}

bool applyForcedChoices(const Instance& instance, Configuration& configuration) {
    bool somethingChanged = true;
    while (somethingChanged) {
        somethingChanged = false;
        for (const Clause& rule : instance.rules) {
            if (isSatisfied(rule, configuration)) {
                continue;
            }
            const Clause undecided = undecidedLiterals(rule, configuration);
            if (undecided.empty()) {
                return false;
            }
            if (undecided.size() == 1) {
                makeTrue(undecided.front(), configuration);
                somethingChanged = true;
            }
        }
    }
    return totalCost(instance, configuration) <= instance.budget;
}

bool applyChoice(const Instance& instance, Literal choice, Configuration& configuration) {
    makeTrue(choice, configuration);
    return applyForcedChoices(instance, configuration);
}
