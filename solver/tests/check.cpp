#include "check.h"

#include <iostream>

namespace {

int failures = 0;

}

void check(bool condition, const std::string& description) {
    if (!condition) {
        ++failures;
        std::cerr << "FAILED: " << description << "\n";
    }
}

int failureCount() {
    return failures;
}
