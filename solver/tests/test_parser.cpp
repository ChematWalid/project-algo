#include <stdexcept>
#include <string>
#include <vector>

#include "check.h"
#include "instance_parser.h"
#include "tests.h"

namespace {

void testBadInputIsRejected() {
    const std::vector<std::string> badInputs = {
        "not json",
        "[]",
        R"({"budget": 1, "services": {"A": 1}, "rules": []})",
        R"({"budget": -1, "services": {"A": 1}, "rules": [], "wishes": []})",
        R"({"budget": 1.5, "services": {"A": 1}, "rules": [], "wishes": []})",
        R"({"budget": 1, "services": {}, "rules": [], "wishes": []})",
        R"({"budget": 1, "services": {"A": -1}, "rules": [], "wishes": []})",
        R"({"budget": 1, "services": {"A": 1, "A": 2}, "rules": [], "wishes": []})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [{}], "wishes": []})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [{"then": ["B"]}], "wishes": []})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [{"then": "A"}], "wishes": []})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [{"if": ["A"], "them": ["A"]}], "wishes": []})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [{"then": ["A"], "formula": 3}], "wishes": []})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [], "wishes": [{"then": ["A"], "formula": "A"}]})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [], "wishes": [{"then": ["A"]}]})",
        R"({"budget": 1, "services": {"A": 1}, "rules": [], "wishes": [{"then": ["A"], "points": 0}]})",
    };
    for (const std::string& text : badInputs) {
        bool rejected = false;
        try {
            parseInstance(text);
        } catch (const std::runtime_error&) {
            rejected = true;
        }
        check(rejected, "rejects " + text);
    }
}

void testRuleFormulaIsAccepted() {
    const Instance instance = parseInstance(
        R"({"budget": 1, "services": {"A": 1, "B": 1},
            "rules": [{"if": ["A"], "then": ["B"], "formula": "A -> B"}], "wishes": []})");
    check(instance.rules.size() == 1, "keeps a rule that carries its formula");
}

}

void testParser() {
    testBadInputIsRejected();
    testRuleFormulaIsAccepted();
}
