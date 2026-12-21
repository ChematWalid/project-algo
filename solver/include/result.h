#pragma once

#include "configuration.h"

struct SearchCounters {
    long long visited = 0;
    long long prunedByBudget = 0;
    long long prunedByRules = 0;
    long long prunedByBound = 0;
};

struct Result {
    bool found = false;
    Configuration configuration; //Path of services that are enabled or disabled
    long long points = 0;
    long long cost = 0;
    SearchCounters counters; //for stats
};
