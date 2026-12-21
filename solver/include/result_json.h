#pragma once

#include <string>

#include "instance.h"
#include "result.h"
#include "search_tree.h"

std::string resultToJson(const Instance& instance, const Result& result, double milliseconds,
                         const SearchTree& tree);

std::string errorToJson(const std::string& message);
