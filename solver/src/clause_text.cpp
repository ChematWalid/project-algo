#include "clause_text.h"

#include <vector>


namespace {

std::string join(const std::vector<std::string>& names, const std::string& separator) {
    std::string text;
    for (const std::string& name : names) {
        if (!text.empty()) {
            text += separator;
        }
        text += name;
    }
    return text;
}

}

std::string clauseToText(const Instance& instance, const Clause& clause) {
    std::vector<std::string> ifNames;
    std::vector<std::string> thenNames;
    for (Literal literal : clause) {
        const std::string& name = instance.services[literal.service].name;
        if (literal.enabled) {
            thenNames.push_back(name);
        } else {
            ifNames.push_back(name);
        }
    }

    const std::string conditions = join(ifNames, " and ");
    const std::string outcomes = join(thenNames, " or ");
    if (ifNames.empty()) {
        return outcomes;
    }
    if (!thenNames.empty()) {
        return conditions + " => " + outcomes;
    }
    if (ifNames.size() == 1) {
        return "not " + conditions;
    }
    return "not (" + conditions + ")";
}
