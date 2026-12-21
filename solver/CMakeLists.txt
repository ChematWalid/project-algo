cmake_minimum_required(VERSION 3.24)
project(rsd_c2 LANGUAGES CXX)

if(NOT CMAKE_BUILD_TYPE)
  set(CMAKE_BUILD_TYPE Release)
endif()

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
add_compile_options(-Wall -Wextra -Wpedantic)

include(FetchContent)
FetchContent_Declare(nlohmann_json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
  FIND_PACKAGE_ARGS)
FetchContent_MakeAvailable(nlohmann_json)

add_library(rsd_core
  src/evaluation.cpp
  src/clause_text.cpp
  src/json_reader.cpp
  src/instance_parser.cpp
  src/propagation.cpp
  src/algorithms.cpp
  src/greedy.cpp
  src/johnson.cpp
  src/brute_force.cpp
  src/branch_and_bound.cpp
  src/file_reader.cpp
  src/measurement.cpp
  src/result_json.cpp)
target_include_directories(rsd_core PUBLIC include)
target_link_libraries(rsd_core PRIVATE nlohmann_json::nlohmann_json)

if(EMSCRIPTEN)
  add_executable(rsd_web src/web_main.cpp)
  target_link_libraries(rsd_web PRIVATE rsd_core nlohmann_json::nlohmann_json)
  target_compile_options(rsd_core PRIVATE -fexceptions)
  target_compile_options(rsd_web PRIVATE -fexceptions)
  target_link_options(rsd_web PRIVATE
    -fexceptions -lembind -sMODULARIZE=1 -sEXPORT_ES6=1 -sSINGLE_FILE=1
    -sENVIRONMENT=web,worker,node -sALLOW_MEMORY_GROWTH=1 -sSTACK_SIZE=1048576)
  set_target_properties(rsd_web PROPERTIES SUFFIX ".mjs")
  return()
endif()

add_executable(rsd_solver src/main.cpp src/console_output.cpp)
target_link_libraries(rsd_solver PRIVATE rsd_core)

add_executable(rsd_benchmark src/benchmark_main.cpp)
target_link_libraries(rsd_benchmark PRIVATE rsd_core)

enable_testing()
add_executable(rsd_tests
  tests/main.cpp
  tests/check.cpp
  tests/test_clauses.cpp
  tests/test_parser.cpp
  tests/test_solvers.cpp
  tests/test_search_tree.cpp)
target_include_directories(rsd_tests PRIVATE tests/include)
target_link_libraries(rsd_tests PRIVATE rsd_core)
add_test(NAME rsd_tests COMMAND rsd_tests)
