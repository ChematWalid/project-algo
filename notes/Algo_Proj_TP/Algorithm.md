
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
It starts with the "best" that was got from Johnson , so it knows the max until now and can cut off (prune) any branches that are hopeless
[[Branch and Bound Johnson]]

---

Heuristics
--
---
Greedy
---
Ranks the services ONCE by points ÷ cost , then decides them in that order (with forced choices) , never going back
[[Greedy]]

Johnson
---
Before EVERY decision , for each undecided service , it estimates the average points with it ON and with it OFF (pretending the rest is decided by coin flips , 1/2 each) , divides the gain by the extra cost (including what it forces) , and decides the service with the best deal
[[Johnson]]

---
Website
--
---
the same C++ code compiled to WebAssembly , so it runs in the browser : edit a problem (or upload the JSON) , see it as a graph , solve it , compare all the algorithms , and play the [[Branch And Bound]] search tree step by step (up to 10 services)

https://chematwalid.github.io/project-algo/
