#pragma once

#include "instance.h"
#include "result.h"

Result solveBranchAndBound(const Instance& instance);

Result solveBranchAndBoundFromJohnson(const Instance& instance);
