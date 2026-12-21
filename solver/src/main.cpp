#include <chrono>
#include <exception>
#include <fstream>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>

#include "branch_and_bound.h"
#include "brute_force.h"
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

Result solve(const std::string& algorithm, const Instance& instance) {
    if (algorithm == "brute") {
        return solveBruteForce(instance);
    }
    if (algorithm == "brute-recursive") {
        return solveBruteForceRecursive(instance);
    }
    if (algorithm == "bnb") {
        return solveBranchAndBound(instance);
    }
    throw std::invalid_argument("Unknown algorithm \"" + algorithm + "\" (use brute, brute-recursive or bnb)");
}

}

int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "Usage: " << argv[0] << " <instance.json> <brute|brute-recursive|bnb>\n";
        return 2;
    }
    try {
        const Instance instance = parseInstance(readFile(argv[1]));
        printInstance(instance);

        const auto start = std::chrono::steady_clock::now();
        const Result result = solve(argv[2], instance);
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
