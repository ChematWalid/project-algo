
```cpp
void search(std::size_t decidedCount, long long cost, int parentNode) { //search for the best solution(like the recursive one except it stops early if it's hopeless)
	++best_.counters.visited;
	const int node = addTreeNode(decidedCount, cost, parentNode);
	if (cost > instance_.budget) {
		++best_.counters.prunedByBudget;
		setOutcome(node, NodeOutcome::PrunedByBudget);
		return;
	}
	if (breaksARule()) { // breaks a rule so it's hopeless to continue
		++best_.counters.prunedByRules;
		setOutcome(node, NodeOutcome::PrunedByRules);
		return;
	}
	if (best_.found && highestReachablePoints(cost) <= best_.points) { //can't beat the best so far, so it's hopeless to continue
		++best_.counters.prunedByBound;
		setOutcome(node, NodeOutcome::PrunedByBound);
		return;
	}
	if (decidedCount == configuration_.size()) { //reached a leaf , record the solution
		recordSolution(cost); // this works because the previous checks ensure that this is valid and the new best so far
		setOutcome(node, NodeOutcome::NewBest); //because if it isn't then highestReachablePoints(cost) <= best_.points would return
		return;
	}

	configuration_[decidedCount] = Choice::Enabled;
	search(decidedCount + 1, cost + instance_.services[decidedCount].cost, node);
	configuration_[decidedCount] = Choice::Disabled;
	search(decidedCount + 1, cost, node);
	configuration_[decidedCount] = Choice::Undecided;
}
```

this is the same solution as the [[Brute Force Recursive]] , but we added the early stoppage of breaking a rule , going over budget , or the wishes already satisfied + the ones still possible can't surpass the current max , so we stop , if we reach the leaf 
```cpp
if (decidedCount == configuration_.size())
```

that means that either this is the first VALID solution found (even with 0 points) , or that it's bigger than the current max , because if not , this would have triggered and exited


```cpp
if (best_.found && highestReachablePoints(cost) <= best_.points) { //can't beat the best so far, so it's hopeless to continue
	++best_.counters.prunedByBound;
	setOutcome(node, NodeOutcome::PrunedByBound);
	return;
}
```


we also add the 

```cpp
...
++best_.counters.prunedByBudget;
...
++best_.counters.prunedByRules;
...
++best_.counters.prunedByBound;
```

for [[Plotting]] and [[Performance and Complexity]]

---
addTreeNode , setOutcome and parentNode
---

these are for drawing the search tree on the website , they save each node (its parent , cost , points , ceiling) and what happened to it (explored , pruned by budget / rule / bound , new best)
the normal bnb has no tree to fill (nullptr) , so they do nothing and the search is the same
