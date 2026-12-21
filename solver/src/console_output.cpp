#include "console_output.h"

#include <cstddef>
#include <iostream>

#include "clause_text.h"

void printInstance(const Instance& instance) {
    std::cout << "Budget: " << instance.budget << "\nServices:\n";
    for (const Service& service : instance.services) {
        std::cout << "  " << service.name << " (cost " << service.cost << ")\n";
    }
    std::cout << "Rules:\n";
    for (const Clause& rule : instance.rules) {
        std::cout << "  " << clauseToText(instance, rule) << "\n";
    }
    std::cout << "Wishes:\n";
    for (const Wish& wish : instance.wishes) {
        std::cout << "  " << clauseToText(instance, wish.clause) << " (" << wish.points
                  << " points)\n";
    }
}

void printResult(const Instance& instance, const Result& result) {
    if (result.found) {
        std::cout << "Enabled:";
        for (std::size_t i = 0; i < instance.services.size(); ++i) {
            if (result.configuration[i] == Choice::Enabled) {
                std::cout << " " << instance.services[i].name;
            }
        }
        std::cout << "\nPoints: " << result.points << "\nCost: " << result.cost << "\n";
    } else {
        std::cout << "No valid configuration\n";
    }
    const SearchCounters& counters = result.counters;
    std::cout << "Visited: " << counters.visited << " (pruned by budget "
              << counters.prunedByBudget << ", by rules " << counters.prunedByRules
              << ", by bound " << counters.prunedByBound << ")\n";
}
