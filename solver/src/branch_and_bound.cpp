#include "branch_and_bound.h"

#include <cstddef>

#include "evaluation.h"
#include "johnson.h"

namespace {

class BranchAndBound {
public:
    BranchAndBound(const Instance& instance, const Result& startingSolution)
        : instance_(instance),
          configuration_(instance.services.size(), Choice::Undecided),
          best_(startingSolution) {}

    Result solve() {
        search(0, 0);
        return best_;
    }

private:
    void search(std::size_t decidedCount, long long cost) { //search for the best solution(like the recursive one except it stops early if it's hopeless)
        ++best_.counters.visited;
        if (cost > instance_.budget) {
            ++best_.counters.prunedByBudget;
            return;
        }
        if (breaksARule()) { // breaks a rule so it's hopeless to continue
            ++best_.counters.prunedByRules;
            return;
        }
        if (best_.found && highestReachablePoints(cost) <= best_.points) { //can't beat the best so far, so it's hopeless to continue
            ++best_.counters.prunedByBound;
            return;
        }
        if (decidedCount == configuration_.size()) { //reached a leaf , record the solution
            recordSolution(cost); // this works because the previous checks ensure that this is valid and the new best so far
            return;               //because if it isn't then highestReachablePoints(cost) <= best_.points would return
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

    long long highestReachablePoints(long long cost) const { //sum the points of the wishes already satisfied or still possible
        long long points = 0;
        for (const Wish& wish : instance_.wishes) {
            if (canStillBeSatisfied(wish.clause, cost)) {
                points += wish.points;
            }
        }
        return points;
    }

    bool canStillBeSatisfied(const Clause& clause, long long cost) const { //true if at least one literal is true or can still become true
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
    const Result noSolutionYet;
    return BranchAndBound(instance, noSolutionYet).solve();
}

Result solveBranchAndBoundFromJohnson(const Instance& instance) {
    return BranchAndBound(instance, solveJohnson(instance)).solve();
}
