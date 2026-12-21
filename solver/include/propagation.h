#pragma once

#include "configuration.h"
#include "instance.h"

bool applyForcedChoices(const Instance& instance, Configuration& configuration);

bool applyChoice(const Instance& instance, Literal choice, Configuration& configuration);
