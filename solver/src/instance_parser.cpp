#include "instance_parser.h"

#include <map>
#include <stdexcept>
#include <vector>

#include "json_reader.h"

namespace {

using ServicePositions = std::map<std::string, int>;

std::vector<Service> parseServices(const Json& services) {
    if (!services.is_object() || services.empty()) {
        throw std::runtime_error("\"services\" must be an object with at least one service");
    }
    std::vector<Service> result;
    for (const auto& item : services.items()) {
        const long long cost = readNumber(item.value(), 0, "cost of " + item.key());
        result.push_back({item.key(), cost});
    }
    return result;
}

ServicePositions findPositions(const std::vector<Service>& services) {
    ServicePositions positions;
    int position = 0;
    for (const Service& service : services) {
        positions[service.name] = position;
        ++position;
    }
    return positions;
}

std::vector<int> parseNames(const Json& object, const char* key, const ServicePositions& positions,
                            const std::string& location) {
    std::vector<int> result;
    if (!object.contains(key)) {
        return result;
    }
    for (const Json& item : requireList(object, key, location)) {
        const std::string name = readText(item, location);
        if (positions.count(name) == 0) {
            throw std::runtime_error("unknown service \"" + name + "\" in " + location);
        }
        result.push_back(positions.at(name));
    }
    return result;
}

Clause parseClause(const Json& object, const ServicePositions& positions, const std::string& location) {
    Clause clause;
    for (int service : parseNames(object, "if", positions, location)) {
        clause.push_back({service, false});
    }
    for (int service : parseNames(object, "then", positions, location)) {
        clause.push_back({service, true});
    }
    if (clause.empty()) {
        throw std::runtime_error(location + " names no service");
    }
    return clause;
}

std::vector<Clause> parseRules(const Json& rules, const ServicePositions& positions) {
    std::vector<Clause> result;
    for (const Json& rule : rules) {
        const std::string location = "rule " + std::to_string(result.size() + 1);
        checkObject(rule, {"if", "then", "formula"}, location);
        if (rule.contains("formula") && !rule["formula"].is_string()) {
            throw std::runtime_error("formula of " + location + " must be text");
        }
        result.push_back(parseClause(rule, positions, location));
    }
    return result;
}

std::vector<Wish> parseWishes(const Json& wishes, const ServicePositions& positions) {
    std::vector<Wish> result;
    for (const Json& wish : wishes) {
        const std::string location = "wish " + std::to_string(result.size() + 1);
        checkObject(wish, {"if", "then", "points"}, location);
        const Clause clause = parseClause(wish, positions, location);
        const long long points = readNumber(requireKey(wish, "points", location), 1,
                                            "points of " + location);
        result.push_back({clause, points});
    }
    return result;
}

}

Instance parseInstance(const std::string& jsonText) {
    const std::string location = "the instance";
    const Json root = parseJsonWithoutRepeatedKeys(jsonText);
    checkObject(root, {"budget", "services", "rules", "wishes"}, location);

    Instance instance;
    instance.budget = readNumber(requireKey(root, "budget", location), 0, "budget");
    instance.services = parseServices(requireKey(root, "services", location));

    const ServicePositions positions = findPositions(instance.services);
    instance.rules = parseRules(requireList(root, "rules", location), positions);
    instance.wishes = parseWishes(requireList(root, "wishes", location), positions);
    return instance;
}
