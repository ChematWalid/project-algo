#pragma once

#include "instance.h"
#include "result.h"
#include "search_tree.h"

Result solveBranchAndBound(const Instance& instance);

Result solveBranchAndBoundFromJohnson(const Instance& instance);

Result solveBranchAndBoundWithTree(const Instance& instance, bool startFromJohnson,
                                   SearchTree& tree);
