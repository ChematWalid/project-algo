#include "brute_force.h"

#include <cstddef>
#include <stdexcept>
#include <string>

#include "evaluation.h"

namespace {

constexpr std::size_t kMaxServices = 30;

void checkSize(const Instance& instance) {
    if (instance.services.size() > kMaxServices) {
        throw std::invalid_argument("Brute force is limited to " + std::to_string(kMaxServices) +
                                    " services");
    }
}

void keepIfBetter(const Instance& instance, const Configuration& configuration, Result& best) {
    if (!isValid(instance, configuration)) {
        return;
    }
    const long long points = totalPoints(instance, configuration);
    if (!best.found || points > best.points) {
        best.found = true;
        best.configuration = configuration;
        best.points = points;
        best.cost = totalCost(instance, configuration);
    }
}

Configuration configurationFromBits(unsigned long long bits, std::size_t serviceCount) {
    Configuration configuration(serviceCount);
    for (std::size_t i = 0; i < serviceCount; ++i) {
        configuration[i] = ((bits >> i) & 1) != 0 ? Choice::Enabled : Choice::Disabled;
    }
    return configuration;
}

void tryAllChoices(const Instance& instance, std::size_t decidedCount,
                   Configuration& configuration, Result& best) {
    ++best.counters.visited;
    if (decidedCount == configuration.size()) {
        keepIfBetter(instance, configuration, best);
        return;
    }
    configuration[decidedCount] = Choice::Enabled;
    tryAllChoices(instance, decidedCount + 1, configuration, best);
    configuration[decidedCount] = Choice::Disabled;
    tryAllChoices(instance, decidedCount + 1, configuration, best);
    configuration[decidedCount] = Choice::Undecided;
}

}

Result solveBruteForce(const Instance& instance) {
    checkSize(instance);
    Result best;
    const std::size_t serviceCount = instance.services.size();
    const unsigned long long configurationCount = 1ULL << serviceCount;
    for (unsigned long long bits = 0; bits < configurationCount; ++bits) {
        ++best.counters.visited;
        keepIfBetter(instance, configurationFromBits(bits, serviceCount), best);
    }
    return best;
}

Result solveBruteForceRecursive(const Instance& instance) {
    checkSize(instance);
    Result best;
    Configuration configuration(instance.services.size(), Choice::Undecided);
    tryAllChoices(instance, 0, configuration, best);
    return best;
}
