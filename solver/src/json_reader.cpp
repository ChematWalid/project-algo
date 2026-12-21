#include "json_reader.h"

#include <stdexcept>
#include <vector>

namespace {

constexpr long long kLargestAllowedNumber = 1'000'000'000;

}

Json parseJsonWithoutRepeatedKeys(const std::string& text) {
    std::vector<std::set<std::string>> keysOfOpenObjects;
    const auto rejectRepeatedKeys = [&](int, Json::parse_event_t event, Json& parsed) {
        if (event == Json::parse_event_t::object_start) {
            keysOfOpenObjects.push_back({});
        } else if (event == Json::parse_event_t::object_end) {
            keysOfOpenObjects.pop_back();
        } else if (event == Json::parse_event_t::key) {
            const std::string key = parsed.get<std::string>();
            const bool isNew = keysOfOpenObjects.back().insert(key).second;
            if (!isNew) {
                throw std::runtime_error("\"" + key + "\" appears twice");
            }
        }
        return true;
    };

    try {
        return Json::parse(text, rejectRepeatedKeys);
    } catch (const Json::parse_error& error) {
        throw std::runtime_error(std::string("this is not correct JSON: ") + error.what());
    }
}

void checkObject(const Json& value, const std::set<std::string>& allowedKeys,
                 const std::string& where) {
    if (!value.is_object()) {
        throw std::runtime_error(where + " must be an object");
    }
    for (const auto& item : value.items()) {
        if (allowedKeys.count(item.key()) == 0) {
            throw std::runtime_error("unknown key \"" + item.key() + "\" in " + where);
        }
    }
}

const Json& requireKey(const Json& object, const char* key, const std::string& where) {
    if (!object.contains(key)) {
        throw std::runtime_error("missing \"" + std::string(key) + "\" in " + where);
    }
    return object.at(key);
}

const Json& requireList(const Json& object, const char* key, const std::string& where) {
    const Json& value = requireKey(object, key, where);
    if (!value.is_array()) {
        throw std::runtime_error("\"" + std::string(key) + "\" in " + where + " must be a list");
    }
    return value;
}

long long readNumber(const Json& value, long long minimum, const std::string& where) {
    const std::string message = where + " must be a whole number from " +
                                std::to_string(minimum) + " to " + std::to_string(kLargestAllowedNumber);
    const bool isNonNegativeInteger = value.is_number_unsigned();
    if (!isNonNegativeInteger || value.get<unsigned long long>() > kLargestAllowedNumber) {
        throw std::runtime_error(message);
    }
    const long long number = value.get<long long>();
    if (number < minimum) {
        throw std::runtime_error(message);
    }
    return number;
}

std::string readText(const Json& value, const std::string& where) {
    if (!value.is_string()) {
        throw std::runtime_error(where + " must contain only names");
    }
    return value.get<std::string>();
}
