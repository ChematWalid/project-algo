#pragma once

#include "algorithms.h"
#include "instance.h"
#include "result.h"

struct Measurement {
    Result result;
    double millisecondsPerRun = 0;
    int runs = 0;
};

Measurement measure(Algorithm algorithm, const Instance& instance);
