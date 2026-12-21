#pragma once

#include <vector>

enum class NodeOutcome { Explored, PrunedByBudget, PrunedByRules, PrunedByBound, NewBest };

struct TreeNode {
    int parent = -1;
    int service = -1;
    bool enabled = false;
    long long cost = 0;
    long long points = 0;
    long long ceiling = 0;
    long long bestPoints = -1;
    NodeOutcome outcome = NodeOutcome::Explored;
};

using SearchTree = std::vector<TreeNode>;
