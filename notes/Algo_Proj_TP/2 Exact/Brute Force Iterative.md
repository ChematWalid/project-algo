


```cpp
Result solveWithLoop() {
	const unsigned long long configurationCount = 1ULL << configuration_.size(); //2^serviceCount
	for (unsigned long long bits = 0; bits < configurationCount; ++bits) { //each number is one configuration, its bits are the services (on or off)
		++best_.counters.visited;
		setConfigurationFromBits(bits); //convert from bits to configuration
		keepIfBetter(); //verify if it satisfies , is the new best
	}
	return best_;
}
```

with a loop , instead of like the recursive one , we don't start at the ROOT and choose a path , we start at the leafs , since we know it's a binary choice tree , that means that each leaf is an arrangement of 1s and 0s , in this solution we use an unsigned long long (64bits) , meaning, that it only handles up until 63 services , because 2^64 doesn't fit in 64 bits (and 64 services would take around 17000 years anyway , at the speed we measured on 30 services : 31 s) , we limit it to 30 because more than that takes too long
so we go through them one by one from 0 to 2^serviceCount - 1
so it's still the same time complexity , just different ways of going through the configurations

