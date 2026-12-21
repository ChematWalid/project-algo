#pragma once

#include <map>
#include <string>

#include "instance.h"
#include "result.h"

using Algorithm = Result (*)(const Instance&);

const std::map<std::string, Algorithm>& algorithmsByName();

std::string algorithmNames();

Algorithm findAlgorithm(const std::string& name);
