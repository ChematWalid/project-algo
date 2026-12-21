#include <exception>
#include <iostream>

#include "algorithms.h"
#include "file_reader.h"
#include "instance_parser.h"
#include "measurement.h"

namespace {

void printCsvLine(const Measurement& measurement) {
    const Result& result = measurement.result;
    const SearchCounters& counters = result.counters;
    std::cout << (result.found ? 1 : 0) << ',' << result.points << ',' << result.cost << ','
              << counters.visited << ',' << counters.prunedByBudget << ','
              << counters.prunedByRules << ',' << counters.prunedByBound << ','
              << measurement.millisecondsPerRun << ',' << measurement.runs << '\n';
}

}

int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "Usage: " << argv[0] << " <instance.json> <" << algorithmNames() << ">\n";
        return 2;
    }
    try {
        const Algorithm algorithm = findAlgorithm(argv[2]);
        const Instance instance = parseInstance(readFile(argv[1]));
        printCsvLine(measure(algorithm, instance));
    } catch (const std::exception& error) {
        std::cerr << "Error: " << error.what() << "\n";
        return 1;
    }
    return 0;
}
