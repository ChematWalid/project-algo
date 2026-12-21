#include "measurement.h"

#include <chrono>

namespace {

constexpr double kMinimumTotalMilliseconds = 50;

using Clock = std::chrono::steady_clock;

double millisecondsSince(Clock::time_point start) {
    const std::chrono::duration<double, std::milli> elapsed = Clock::now() - start;
    return elapsed.count();
}

}

Measurement measure(Algorithm algorithm, const Instance& instance) {
    Measurement measurement;
    const Clock::time_point start = Clock::now();
    double totalMilliseconds = 0;
    while (measurement.runs == 0 || totalMilliseconds < kMinimumTotalMilliseconds) {
        measurement.result = algorithm(instance);
        ++measurement.runs;
        totalMilliseconds = millisecondsSince(start);
    }
    measurement.millisecondsPerRun = totalMilliseconds / measurement.runs;
    return measurement;
}
