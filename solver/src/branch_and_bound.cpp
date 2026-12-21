#include "branch_and_bound.h"

#include <cstddef>

#include "evaluation.h"

namespace {

class BranchAndBound {
public:
    explicit BranchAndBound(const Instance& instance)
        : instance_(instance), configuration_(instance.services.size(), Choice::Undecided) {}

    Result solve() {
        search(0, 0);
        return best_;
    }

private:
    void search(std::size_t decidedCount, long long cost) {
        ++best_.counters.visited;
        if (cost > instance_.budget) {
            ++best_.counters.prunedByBudget;
            return;
        }
        if (breaksARule()) {
            ++best_.counters.prunedByRules;
            return;
        }
        if (best_.found && highestReachablePoints(cost) <= best_.points) {
            ++best_.counters.prunedByBound;
            return;
        }
        if (decidedCount == configuration_.size()) {
            recordSolution(cost);
            return;
        }

        configuration_[decidedCount] = Choice::Enabled;
        search(decidedCount + 1, cost + instance_.services[decidedCount].cost);
        configuration_[decidedCount] = Choice::Disabled;
        search(decidedCount + 1, cost);
        configuration_[decidedCount] = Choice::Undecided;
    }

    void recordSolution(long long cost) {
        best_.found = true;
        best_.configuration = configuration_;
        best_.points = totalPoints(instance_, configuration_);
        best_.cost = cost;
    }

    bool breaksARule() const {
        for (const Clause& rule : instance_.rules) {
            if (isViolated(rule, configuration_)) {
                return true;
            }
        }
        return false;
    }

    long long highestReachablePoints(long long cost) const {
        long long points = 0;
        for (const Wish& wish : instance_.wishes) {
            if (canStillBeSatisfied(wish.clause, cost)) {
                points += wish.points;
            }
        }
        return points;
    }

    bool canStillBeSatisfied(const Clause& clause, long long cost) const {
        for (Literal literal : clause) {
            if (canStillBeTrue(literal, cost)) {
                return true;
            }
        }
        return false;
    }

    bool canStillBeTrue(Literal literal, long long cost) const {
        if (configuration_[literal.service] != Choice::Undecided) {
            return isTrue(literal, configuration_);
        }
        const long long extraCost = literal.enabled ? instance_.services[literal.service].cost : 0;
        return cost + extraCost <= instance_.budget;
    }

    const Instance& instance_;
    Configuration configuration_;
    Result best_;
};

}

Result solveBranchAndBound(const Instance& instance) {
    return BranchAndBound(instance).solve();
}
