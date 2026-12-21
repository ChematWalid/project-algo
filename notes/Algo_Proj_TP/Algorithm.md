
**Exact Solutions**
--
Brute Force
---
The brute force solution is for checking and verifying every combination of the services (on or off) and seeing if they satisfy the rules , the cost is less than or equal to the budget , and the points gained is bigger than the previous one

[[Brute Force Iterative]]
[[Brute Force Recursive]]

---
Branch And Bound
---
As for branch and bound , it is the same recursive solution , but it stops early if there is NO way (Hopeless) to either surpass the previous maximum (the wishes already satisfied + the ones still possible can't add up to surpass the current max) , OR , that one rule is broken , OR , that we went over budget , so we exit earlier

[[Branch And Bound]]

---
Branch And Bound Johnson
---


---

Heuristics
--
---
Greedy
---
[[Greedy]]