#include "result_json.h"

#include "json_reader.h"

namespace {

const char* outcomeName(NodeOutcome outcome) {
    switch (outcome) {
    case NodeOutcome::PrunedByBudget:
        return "budget";
    case NodeOutcome::PrunedByRules:
        return "rule";
    case NodeOutcome::PrunedByBound:
        return "bound";
    case NodeOutcome::NewBest:
        return "best";
    case NodeOutcome::Explored:
        break;
    }
    return "explored";
}

Json enabledNames(const Instance& instance, const Configuration& configuration) {
    Json names = Json::array();
    for (std::size_t i = 0; i < configuration.size(); ++i) {
        if (configuration[i] == Choice::Enabled) {
            names.push_back(instance.services[i].name);
        }
    }
    return names;
}

Json countersToJson(const SearchCounters& counters) {
    return {{"visited", counters.visited},
            {"prunedByBudget", counters.prunedByBudget},
            {"prunedByRules", counters.prunedByRules},
            {"prunedByBound", counters.prunedByBound}};
}

Json treeToJson(const SearchTree& tree) {
    Json nodes = Json::array();
    for (const TreeNode& node : tree) {
        nodes.push_back({{"parent", node.parent},
                         {"service", node.service},
                         {"enabled", node.enabled},
                         {"cost", node.cost},
                         {"points", node.points},
                         {"ceiling", node.ceiling},
                         {"best", node.bestPoints},
                         {"outcome", outcomeName(node.outcome)}});
    }
    return nodes;
}

}

std::string resultToJson(const Instance& instance, const Result& result, double milliseconds,
                         const SearchTree& tree) {
    const Json json = {{"ok", true},
                       {"found", result.found},
                       {"points", result.points},
                       {"cost", result.cost},
                       {"enabled", enabledNames(instance, result.configuration)},
                       {"counters", countersToJson(result.counters)},
                       {"milliseconds", milliseconds},
                       {"tree", treeToJson(tree)}};
    return json.dump();
}

std::string errorToJson(const std::string& message) {
    const Json json = {{"ok", false}, {"error", message}};
    return json.dump();
}
