#pragma once

#include <string>

inline const std::string kWorkedExample = R"({
  "budget": 130,
  "services": {"Firewall": 60, "VPN": 40, "IDS": 70, "Backup": 35},
  "rules": [{"if": ["VPN"], "then": ["Firewall"]}],
  "wishes": [{"then": ["VPN"], "points": 12},
             {"then": ["IDS"], "points": 8},
             {"then": ["Backup"], "points": 5}]
})";
