#include <chrono>
#include <exception>
#include <fstream>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>

#include "algorithms.h"
#include "console_output.h"
#include "instance_parser.h"

namespace {

std::string readFile(const std::string& path) {
    std::ifstream file(path);
    if (!file) {
        throw std::runtime_error("Cannot open " + path);
    }
    std::ostringstream text;
    text << file.rdbuf();
    return text.str();
}

std::string algorithmNames() {
    std::string names;
    for (const auto& entry : algorithmsByName()) {
        names += (names.empty() ? "" : "|") + entry.first;
    }
    return names;
}

Algorithm findAlgorithm(const std::string& name) {
    const auto found = algorithmsByName().find(name);
    if (found == algorithmsByName().end()) {
        throw std::invalid_argument("Unknown algorithm \"" + name + "\" (use " +
                                    algorithmNames() + ")");
    }
    return found->second;
}

}

int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "Usage: " << argv[0] << " <instance.json> <" << algorithmNames() << ">\n";
        return 2;
    }
    try {
        const Algorithm solve = findAlgorithm(argv[2]);
        const Instance instance = parseInstance(readFile(argv[1]));
        printInstance(instance);

        const auto start = std::chrono::steady_clock::now();
        const Result result = solve(instance);
        const std::chrono::duration<double, std::milli> elapsed =
            std::chrono::steady_clock::now() - start;

        std::cout << "\n";
        printResult(instance, result);
        std::cout << "Time: " << elapsed.count() << " ms\n";
    } catch (const std::exception& error) {
        std::cerr << "Error: " << error.what() << "\n";
        return 1;
    }
    return 0;
}
