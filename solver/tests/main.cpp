#include <iostream>

#include "check.h"
#include "tests.h"

int main() {
    testClauses();
    testParser();
    testSolvers();
    if (failureCount() > 0) {
        std::cerr << failureCount() << " checks failed\n";
        return 1;
    }
    std::cout << "All tests passed\n";
    return 0;
}
