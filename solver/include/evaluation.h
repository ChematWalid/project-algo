#pragma once

#include "configuration.h"
#include "instance.h"

bool isTrue(Literal literal, const Configuration& configuration);

bool isFalse(Literal literal, const Configuration& configuration);

bool isSatisfied(const Clause& clause, const Configuration& configuration);

bool isViolated(const Clause& clause, const Configuration& configuration);

long long totalCost(const Instance& instance, const Configuration& configuration);

long long totalPoints(const Instance& instance, const Configuration& configuration);

bool isValid(const Instance& instance, const Configuration& configuration);
