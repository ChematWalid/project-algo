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
                            const std::string& where) {
    std::vector<int> result;
    if (!object.contains(key)) {
        return result;
    }
    for (const Json& item : requireList(object, key, where)) {
        const std::string name = readText(item, where);
        if (positions.count(name) == 0) {
            throw std::runtime_error("unknown service \"" + name + "\" in " + where);
        }
        result.push_back(positions.at(name));
    }
    return result;
}

Clause parseClause(const Json& object, const ServicePositions& positions, const std::string& where) {
    Clause clause;
    for (int service : parseNames(object, "if", positions, where)) {
        clause.push_back({service, false});
    }
    for (int service : parseNames(object, "then", positions, where)) {
        clause.push_back({service, true});
    }
    if (clause.empty()) {
        throw std::runtime_error(where + " names no service");
    }
    return clause;
}

std::vector<Clause> parseRules(const Json& rules, const ServicePositions& positions) {
    std::vector<Clause> result;
    for (const Json& rule : rules) {
        const std::string where = "rule " + std::to_string(result.size() + 1);
        checkObject(rule, {"if", "then"}, where);
        result.push_back(parseClause(rule, positions, where));
    }
    return result;
}

std::vector<Wish> parseWishes(const Json& wishes, const ServicePositions& positions) {
    std::vector<Wish> result;
    for (const Json& wish : wishes) {
        const std::string where = "wish " + std::to_string(result.size() + 1);
        checkObject(wish, {"if", "then", "points"}, where);
        const Clause clause = parseClause(wish, positions, where);
        const long long points = readNumber(requireKey(wish, "points", where), 1,
                                            "points of " + where);
        result.push_back({clause, points});
    }
    return result;
}

}

Instance parseInstance(const std::string& jsonText) {
    const std::string where = "the instance";
    const Json root = parseJsonWithoutRepeatedKeys(jsonText);
    checkObject(root, {"budget", "services", "rules", "wishes"}, where);

    Instance instance;
    instance.budget = readNumber(requireKey(root, "budget", where), 0, "budget");
    instance.services = parseServices(requireKey(root, "services", where));

    const ServicePositions positions = findPositions(instance.services);
    instance.rules = parseRules(requireList(root, "rules", where), positions);
    instance.wishes = parseWishes(requireList(root, "wishes", where), positions);
    return instance;
}
