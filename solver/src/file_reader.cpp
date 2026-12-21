#include "file_reader.h"

#include <fstream>
#include <sstream>
#include <stdexcept>

std::string readFile(const std::string& path) {
    std::ifstream file(path);
    if (!file) {
        throw std::runtime_error("Cannot open " + path);
    }
    std::ostringstream text;
    text << file.rdbuf();
    return text.str();
}
