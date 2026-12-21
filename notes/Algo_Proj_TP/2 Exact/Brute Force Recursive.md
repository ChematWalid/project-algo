
```cpp
void search(std::size_t decidedCount) {
	++best_.counters.visited; //for stats
	if (decidedCount == configuration_.size()) {
		keepIfBetter();
		return;
	}
	//try left and right and increment to the next service to check (decidedCount)
	configuration_[decidedCount] = Choice::Enabled;
	search(decidedCount + 1);
	configuration_[decidedCount] = Choice::Disabled;
	search(decidedCount + 1);
	configuration_[decidedCount] = Choice::Undecided;
}
```

we first add the number of nodes visited 1 , then verify if we're in a leaf (finished all services) , we keep the configuration if it's better , wish points are better , after verifying that it's a VALID configuration (satisfies rules , doesn't go over budget)


```cpp
void keepIfBetter() {
	if (!isValid(instance_, configuration_)) { //skip THIS configuration if it breaks a rule or goes over budget
		return;
	}
	const long long points = totalPoints(instance_, configuration_);
	if (!best_.found || points > best_.points) { //first valid configuration, or strictly better than the current best
		best_.found = true;
		best_.configuration = configuration_;
		best_.points = points;
		best_.cost = totalCost(instance_, configuration_);
	}
}
```

To improve this solution, we have to stop if we know that it's hopeless to continue , meaning that we know that we can't surpass the current max's points , or that a rule is broken , or that we went over budget
Which is [[Branch And Bound]]
