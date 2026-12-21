#include "brute_force.h"

#include <cstddef>
#include <stdexcept>
#include <string>

#include "evaluation.h"

namespace {

constexpr std::size_t kMaxServices = 30;

class BruteForce {
public:
    explicit BruteForce(const Instance& instance)
        : instance_(instance),
          configuration_(instance.services.size(), Choice::Undecided) { //start with every service Undecided
        if (instance.services.size() > kMaxServices) {
            throw std::invalid_argument("Brute force is limited to " +
                                        std::to_string(kMaxServices) + " services");
        }
    }

    Result solveWithLoop() {
        const unsigned long long configurationCount = 1ULL << configuration_.size(); //2^serviceCount
        for (unsigned long long bits = 0; bits < configurationCount; ++bits) { //each number is one configuration, its bits are the services (on or off)
            ++best_.counters.visited;
            setConfigurationFromBits(bits); //convert from bits to configuration
            keepIfBetter(); //verify if it satisfies , is the new best
        }
        return best_;
    }

    Result solveRecursively() {
        search(0); //start the recursion at the root, 0 services decided
        return best_;
    }

private:
    void setConfigurationFromBits(unsigned long long bits) {
        for (std::size_t i = 0; i < configuration_.size(); ++i) {
            configuration_[i] = ((bits >> i) & 1) != 0 ? Choice::Enabled : Choice::Disabled;
        }
    }

    void search(std::size_t decidedCount) {
        ++best_.counters.visited; //for stats
        if (decidedCount == configuration_.size()) {
            keepIfBetter();
            return;
        }
        //try left and right and increment to the next service to check (decidedCount)
        configuration_[decidedCount] = Choice::Enabled;
        search(decidedCount + 1);
        configuration_[decidedCount] = Choice::Disabled;
        search(decidedCount + 1);
        configuration_[decidedCount] = Choice::Undecided;
    }

    void keepIfBetter() {
        if (!isValid(instance_, configuration_)) { //skip THIS configuration if it breaks a rule or goes over budget
            return;
        }
        const long long points = totalPoints(instance_, configuration_);
        if (!best_.found || points > best_.points) { //first valid configuration, or strictly better than the current best
            best_.found = true;
            best_.configuration = configuration_;
            best_.points = points;
            best_.cost = totalCost(instance_, configuration_);
        }
    }

    const Instance& instance_;
    Configuration configuration_;
    Result best_;
};

}

Result solveBruteForce(const Instance& instance) {
    return BruteForce(instance).solveWithLoop();
}

Result solveBruteForceRecursive(const Instance& instance) {
    return BruteForce(instance).solveRecursively();
}
