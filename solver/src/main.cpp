#include <chrono>
#include <exception>
#include <iostream>
#include <string>

#include "algorithms.h"
#include "console_output.h"
#include "file_reader.h"
#include "instance_parser.h"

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
