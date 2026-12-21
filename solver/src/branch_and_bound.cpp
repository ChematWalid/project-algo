#include "branch_and_bound.h"

#include <cstddef>

#include "evaluation.h"
#include "johnson.h"

namespace {

class BranchAndBound {
public:
    BranchAndBound(const Instance& instance, const Result& startingSolution, SearchTree* tree)
        : instance_(instance),
          configuration_(instance.services.size(), Choice::Undecided),
          best_(startingSolution),
          tree_(tree) {}

    Result solve() {
        search(0, 0, -1);
        return best_;
    }

private:
    void search(std::size_t decidedCount, long long cost, int parentNode) { //search for the best solution(like the recursive one except it stops early if it's hopeless)
        ++best_.counters.visited;
        const int node = addTreeNode(decidedCount, cost, parentNode);
        if (cost > instance_.budget) {
            ++best_.counters.prunedByBudget;
            setOutcome(node, NodeOutcome::PrunedByBudget);
            return;
        }
        if (breaksARule()) { // breaks a rule so it's hopeless to continue
            ++best_.counters.prunedByRules;
            setOutcome(node, NodeOutcome::PrunedByRules);
            return;
        }
        if (best_.found && highestReachablePoints(cost) <= best_.points) { //can't beat the best so far, so it's hopeless to continue
            ++best_.counters.prunedByBound;
            setOutcome(node, NodeOutcome::PrunedByBound);
            return;
        }
        if (decidedCount == configuration_.size()) { //reached a leaf , record the solution
            recordSolution(cost); // this works because the previous checks ensure that this is valid and the new best so far
            setOutcome(node, NodeOutcome::NewBest); //because if it isn't then highestReachablePoints(cost) <= best_.points would return
            return;
        }

        configuration_[decidedCount] = Choice::Enabled;
        search(decidedCount + 1, cost + instance_.services[decidedCount].cost, node);
        configuration_[decidedCount] = Choice::Disabled;
        search(decidedCount + 1, cost, node);
        configuration_[decidedCount] = Choice::Undecided;
    }

    int addTreeNode(std::size_t decidedCount, long long cost, int parentNode) {
        if (tree_ == nullptr) {
            return -1;
        }
        TreeNode treeNode;
        treeNode.parent = parentNode;
        if (decidedCount > 0) {
            treeNode.service = static_cast<int>(decidedCount - 1);
            treeNode.enabled = configuration_[decidedCount - 1] == Choice::Enabled;
        }
        treeNode.cost = cost;
        treeNode.points = totalPoints(instance_, configuration_);
        treeNode.ceiling = highestReachablePoints(cost);
        treeNode.bestPoints = best_.found ? best_.points : -1;
        tree_->push_back(treeNode);
        return static_cast<int>(tree_->size()) - 1;
    }

    void setOutcome(int node, NodeOutcome outcome) {
        if (node >= 0) {
            (*tree_)[static_cast<std::size_t>(node)].outcome = outcome;
        }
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
    SearchTree* tree_;
};

}

Result solveBranchAndBound(const Instance& instance) {
    const Result noSolutionYet;
    return BranchAndBound(instance, noSolutionYet, nullptr).solve();
}

Result solveBranchAndBoundFromJohnson(const Instance& instance) {
    return BranchAndBound(instance, solveJohnson(instance), nullptr).solve();
}

Result solveBranchAndBoundWithTree(const Instance& instance, bool startFromJohnson,
                                   SearchTree& tree) {
    const Result startingSolution = startFromJohnson ? solveJohnson(instance) : Result();
    return BranchAndBound(instance, startingSolution, &tree).solve();
}
