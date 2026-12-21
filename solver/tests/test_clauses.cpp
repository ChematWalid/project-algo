#include <cstddef>
#include <string>
#include <vector>

#include "check.h"
#include "clause_text.h"
#include "evaluation.h"
#include "instance_parser.h"
#include "tests.h"
#include "worked_example.h"

namespace {

std::string nameList(const std::vector<std::string>& names) {
    std::string list;
    for (const std::string& name : names) {
        list += (list.empty() ? "\"" : ", \"") + name + "\"";
    }
    return "[" + list + "]";
}

constexpr int kEmptyClauseCode = 0;
constexpr int kClauseCodeCount = 27;
constexpr int kConfigurationCount = 8;

enum class Role { Absent, InIf, InThen };

struct ClauseCase {
    std::vector<Role> roles;
    std::string json;
};

ClauseCase makeCase(int code) {
    const std::vector<std::string> names = {"A", "B", "C"};
    ClauseCase result;
    std::vector<std::string> ifNames;
    std::vector<std::string> thenNames;
    for (int i = 0; i < 3; ++i) {
        const Role role = static_cast<Role>(code % 3);
        code /= 3;
        result.roles.push_back(role);
        if (role == Role::InIf) {
            ifNames.push_back(names[i]);
        } else if (role == Role::InThen) {
            thenNames.push_back(names[i]);
        }
    }
    result.json = R"({"budget": 0, "services": {"A": 0, "B": 0, "C": 0}, "wishes": [], )"
                  R"("rules": [{"if": )" + nameList(ifNames) +
                  R"(, "then": )" + nameList(thenNames) + "}]}";
    return result;
}

bool ifThenHolds(const std::vector<Role>& roles, const Configuration& configuration) {
    bool allConditionsOn = true;
    bool someOutcomeOn = false;
    for (std::size_t i = 0; i < roles.size(); ++i) {
        const bool on = configuration[i] == Choice::Enabled;
        if (roles[i] == Role::InIf && !on) {
            allConditionsOn = false;
        }
        if (roles[i] == Role::InThen && on) {
            someOutcomeOn = true;
        }
    }
    return !allConditionsOn || someOutcomeOn;
}

void testEveryClauseCanBeWritten() {
    for (int code = kEmptyClauseCode + 1; code < kClauseCodeCount; ++code) {
        const ClauseCase clauseCase = makeCase(code);
        const Clause clause = parseInstance(clauseCase.json).rules.at(0);
        const std::string label = "clause " + std::to_string(code);

        for (int bits = 0; bits < kConfigurationCount; ++bits) {
            Configuration configuration;
            for (int i = 0; i < 3; ++i) {
                const bool on = ((bits >> i) & 1) == 1;
                configuration.push_back(on ? Choice::Enabled : Choice::Disabled);
            }
            check(isSatisfied(clause, configuration) == ifThenHolds(clauseCase.roles, configuration),
                  label + ": meaning");
        }
    }
}

void testClauseText() {
    const Instance instance = parseInstance(kWorkedExample);
    const Literal firewallOn = {0, true};
    const Literal firewallOff = {0, false};
    const Literal vpnOn = {1, true};
    const Literal vpnOff = {1, false};
    const Literal idsOn = {2, true};
    const Literal backupOn = {3, true};
    check(clauseToText(instance, {vpnOff, firewallOn}) == "VPN => Firewall", "text of an implication");
    check(clauseToText(instance, {firewallOff, vpnOff, idsOn, backupOn}) ==
              "Firewall and VPN => IDS or Backup",
          "text of a long implication");
    check(clauseToText(instance, {firewallOn, vpnOn}) == "Firewall or VPN", "text of a choice");
    check(clauseToText(instance, {firewallOff, vpnOff}) == "not (Firewall and VPN)", "text of an exclusion");
    check(clauseToText(instance, {firewallOff}) == "not Firewall", "text of a forbidden service");
}

}

void testClauses() {
    testEveryClauseCanBeWritten();
    testClauseText();
}
