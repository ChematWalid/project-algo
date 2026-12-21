#pragma once

#include <set>
#include <string>

#include <nlohmann/json.hpp>

using Json = nlohmann::ordered_json;

Json parseJsonWithoutRepeatedKeys(const std::string& text);

void checkObject(const Json& value, const std::set<std::string>& allowedKeys,
                 const std::string& where);

const Json& requireKey(const Json& object, const char* key, const std::string& where);

const Json& requireList(const Json& object, const char* key, const std::string& where);

long long readNumber(const Json& value, long long minimum, const std::string& where);

std::string readText(const Json& value, const std::string& where);
