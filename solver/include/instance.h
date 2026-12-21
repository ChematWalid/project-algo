#pragma once

#include <string>
#include <vector>

struct Literal {
    int service = 0;
    bool enabled = false;
};

using Clause = std::vector<Literal>;

struct Service {
    std::string name;
    long long cost = 0;
};

struct Wish {
    Clause clause;
    long long points = 0;
};

struct Instance {
    std::vector<Service> services;
    long long budget = 0;
    std::vector<Clause> rules;
    std::vector<Wish> wishes;
};
