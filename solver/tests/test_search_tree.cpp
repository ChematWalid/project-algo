#include <string>

#include "branch_and_bound.h"
#include "check.h"
#include "instance_parser.h"
#include "result_json.h"
#include "tests.h"
#include "worked_example.h"

namespace {

int countOutcome(const SearchTree& tree, NodeOutcome outcome) {
    int count = 0;
    for (const TreeNode& node : tree) {
        if (node.outcome == outcome) {
            ++count;
        }
    }
    return count;
}

void testTreeMatchesCounters() {
    const Instance instance = parseInstance(kWorkedExample);
    SearchTree tree;
    const Result result = solveBranchAndBoundWithTree(instance, false, tree);
    const Result plain = solveBranchAndBound(instance);

    check(result.points == plain.points && result.configuration == plain.configuration,
          "tree recording does not change the answer");
    check(static_cast<long long>(tree.size()) == result.counters.visited,
          "one tree node per visited node");
    check(tree.front().parent == -1 && tree.front().service == -1, "the root has no parent");
    check(tree[1].parent == 0 && tree[1].service == 0 && tree[1].enabled,
          "the first child enables the first service");
    check(countOutcome(tree, NodeOutcome::PrunedByBudget) == 2, "tree marks 2 budget prunes");
    check(countOutcome(tree, NodeOutcome::PrunedByRules) == 1, "tree marks 1 rule prune");
    check(countOutcome(tree, NodeOutcome::PrunedByBound) == 4, "tree marks 4 bound prunes");
    check(tree.front().ceiling == 25, "the root ceiling counts every wish");
    check(tree.front().points == 0, "the root has no points yet");
    check(tree[1].points == 0 && tree[2].points == 12, "enabling VPN secures its 12 points");
}

void testTreeFromJohnson() {
    const Instance instance = parseInstance(kWorkedExample);
    SearchTree tree;
    solveBranchAndBoundWithTree(instance, true, tree);
    check(tree.size() == 7, "tree from Johnson has 7 nodes");
    check(tree.front().bestPoints == 13, "tree from Johnson starts with 13 points");
}

void testJsonOutput() {
    const Instance instance = parseInstance(kWorkedExample);
    SearchTree tree;
    const Result result = solveBranchAndBoundWithTree(instance, false, tree);
    const std::string json = resultToJson(instance, result, 1.5, tree);
    check(json.find("\"enabled\":[\"IDS\",\"Backup\"]") != std::string::npos,
          "JSON lists the enabled services by name");
    check(json.find("\"outcome\":\"rule\"") != std::string::npos, "JSON names node outcomes");
    check(errorToJson("bad").find("\"ok\":false") != std::string::npos, "JSON reports errors");
}

}

void testSearchTree() {
    testTreeMatchesCounters();
    testTreeFromJohnson();
    testJsonOutput();
}
