#include "brute_force.h"

#include <cstddef>
#include <stdexcept>
#include <string>

#include "evaluation.h"

namespace {

constexpr std::size_t kMaxServices = 30;

Configuration configurationFromBits(unsigned long long bits, std::size_t serviceCount) {
    Configuration configuration(serviceCount);
    for (std::size_t i = 0; i < serviceCount; ++i) {
        configuration[i] = ((bits >> i) & 1) != 0 ? Choice::Enabled : Choice::Disabled;
    }
    return configuration;
}

}

Result solveBruteForce(const Instance& instance) {
    const std::size_t serviceCount = instance.services.size();
    if (serviceCount > kMaxServices) {
        throw std::invalid_argument("Brute force is limited to " + std::to_string(kMaxServices) +
                                    " services");
    }

    Result best;
    const unsigned long long configurationCount = 1ULL << serviceCount;
    for (unsigned long long bits = 0; bits < configurationCount; ++bits) {
        const Configuration configuration = configurationFromBits(bits, serviceCount);
        ++best.counters.visited;
        if (!isValid(instance, configuration)) {
            continue;
        }
        const long long points = totalPoints(instance, configuration);
        if (!best.found || points > best.points) {
            best.found = true;
            best.configuration = configuration;
            best.points = points;
            best.cost = totalCost(instance, configuration);
        }
    }
    return best;
}
