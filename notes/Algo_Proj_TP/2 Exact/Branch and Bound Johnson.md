It's the same [[Branch And Bound]] , but it doesn't start with an empty best , it starts with the solution found by [[Johnson]]

```cpp
Result solveBranchAndBound(const Instance& instance) {
    const Result noSolutionYet;
    return BranchAndBound(instance, noSolutionYet, nullptr).solve();
}

Result solveBranchAndBoundFromJohnson(const Instance& instance) {
    return BranchAndBound(instance, solveJohnson(instance), nullptr).solve();
}
```

(nullptr = don't save the search tree , only the website needs it)

it does NOT continue from where johnson stopped , it starts again from the ROOT , it just already knows that Johnson's score (13 in the example) is possible , so the bound check can prune from the very first node :

```cpp
if (best_.found && highestReachablePoints(cost) <= best_.points)
```

| Version     | best at the start | Bound check                           |
| ----------- | ----------------- | ------------------------------------- |
| bnb         | nothing           | can't prune until the first leaf      |
| bnb-johnson | Johnson's score   | can prune from the first node         |

---
Example
---

| Node | Decided               | Ceiling | Best | Result                         |
| ---- | --------------------- | ------- | ---- | ------------------------------ |
| root | nothing               | 25      | 13   | continue                       |
| 1    | Firewall ON           | 25      | 13   | continue                       |
| 2    | Firewall ON , VPN ON  | 12      | 13   | pruned                         |
| 3    | Firewall ON , VPN OFF | 13      | 13   | pruned (a tie can't improve)   |
| 4    | Firewall OFF          | 25      | 13   | continue                       |
| 5    | Firewall OFF , VPN ON | -       | 13   | pruned : rule broken           |
| 6    | Firewall OFF , VPN OFF| 13      | 13   | pruned                         |

7 nodes instead of 17 , and it never reaches a leaf , it PROVED that nothing beats 13 , so it returns johnson's answer

---
It's still exact
---

- if johnson is wrong , branch and bound finds the better answer and replaces it
- if johnson finds nothing , best starts empty , so it searches exactly like bnb

---
Why it doesn't save much on big instances
---

on 30 services it only saved about 19% of the nodes (between 12% and 28% depending on the instance) , a good start only helps if the ceiling is TIGHT (close to the real best) , ours is loose : it counts every wish that could still be satisfied ALONE , even if they can't all fit in the budget together
