#include "greedy.h"

#include <algorithm>
#include <cstddef>
#include <limits>
#include <vector>

#include "evaluation.h"
#include "propagation.h"

namespace {

struct RankedService {
    int service = 0;
    double pointsPerCost = 0;
};

long long pointsAskingFor(int service, const Instance& instance) {
    long long points = 0;
    for (const Wish& wish : instance.wishes) {
        for (Literal literal : wish.clause) {
            if (literal.service == service && literal.enabled) {
                points += wish.points;
                break;
            }
        }
    }
    return points;
}

double pointsPerCost(int service, const Instance& instance) {
    const long long points = pointsAskingFor(service, instance);
    const long long cost = instance.services[service].cost;
    if (points == 0) {
        return 0;
    }
    if (cost == 0) {
        return std::numeric_limits<double>::infinity();
    }
    return static_cast<double>(points) / static_cast<double>(cost);
}

bool isMoreProfitable(const RankedService& left, const RankedService& right) {
    return left.pointsPerCost > right.pointsPerCost;
}

std::vector<RankedService> rankServices(const Instance& instance) {
    std::vector<RankedService> ranking;
    for (std::size_t i = 0; i < instance.services.size(); ++i) {
        const int service = static_cast<int>(i);
        ranking.push_back({service, pointsPerCost(service, instance)});
    }
    std::stable_sort(ranking.begin(), ranking.end(), isMoreProfitable);
    return ranking;
}

bool decideService(const Instance& instance, const RankedService& ranked,
                   Configuration& configuration) {
    const bool enableFirst = ranked.pointsPerCost > 0;
    for (bool enabled : {enableFirst, !enableFirst}) {
        Configuration attempt = configuration;
        if (applyChoice(instance, {ranked.service, enabled}, attempt)) {
            configuration = attempt;
            return true;
        }
    }
    return false;
}

}

Result solveGreedy(const Instance& instance) {
    Configuration configuration(instance.services.size(), Choice::Undecided);
    if (!applyForcedChoices(instance, configuration)) {
        return {};
    }
    for (const RankedService& ranked : rankServices(instance)) {
        if (configuration[ranked.service] != Choice::Undecided) {
            continue;
        }
        if (!decideService(instance, ranked, configuration)) {
            return {};
        }
    }
    return makeResult(instance, configuration);
}
