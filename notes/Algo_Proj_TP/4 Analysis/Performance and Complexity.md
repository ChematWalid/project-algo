Notation
---

| Symbol | Meaning                                                     | In our instances |
| ------ | ----------------------------------------------------------- | ---------------- |
| n      | number of services                                          |                  |
| H      | total number of literals in all the rules                   | about 2n         |
| W      | total number of literals in all the wishes                  | about 1.4n       |
| P      | passes of the forced choices loop (each pass fixes >= 1 service) | at most n + 1 , usually 1 or 2 |

so in our instances H and W are O(n)

the cost of the small helpers (from evaluation.cpp and propagation.cpp) :

| Function           | Time      | Why                                  |
| ------------------ | --------- | ------------------------------------ |
| isSatisfied / isViolated | O(length of the clause) | one loop over its literals |
| totalCost          | O(n)      | one loop over the services           |
| totalPoints        | O(W)      | every wish , every literal           |
| isValid            | O(H + n)  | every rule + totalCost               |
| applyForcedChoices | O(P x H + n) | P passes over every rule , then totalCost |

---
[[Brute Force Iterative]]
---

- 2^n configurations
- for each one : setConfigurationFromBits O(n) + isValid O(H + n) + totalPoints O(W)

time : O(2^n x (n + H + W)) , with H , W = O(n) => O(2^n x n)

memory : O(n) (one configuration + the best one) , plus the instance

---
[[Brute Force Recursive]]
---

- the tree has 2^(n+1) - 1 nodes : 2^n leaves and 2^n - 1 nodes above them
- a node above the leaves costs O(1) (set a choice , call twice)
- a leaf costs O(n + H + W) (keepIfBetter)

time : O(2^n x (n + H + W)) , the SAME as the loop , it visits about twice more nodes , but a constant factor doesn't change the complexity

memory : O(n) , the recursion goes n levels deep + the configuration

---
[[Branch And Bound]]
---

- worst case : nothing is pruned , so it visits the whole tree : 2^(n+1) - 1 nodes
- each node : budget check O(1) + breaksARule O(H) + highestReachablePoints O(W) , a leaf also copies the configuration O(n)

time : O(2^n x (n + H + W)) in the WORST case , the same as brute force

but in practice it visits much less : about 1.43^n nodes in our tests instead of 2^n (5 million instead of 2 200 billion at 40 services)

each node costs more than in brute force (about 230 ns against 10 ns) because of the checks , that's why it's slower than brute force on tiny instances

memory : O(n)

---
[[Branch and Bound Johnson]]
---

time : Johnson + Branch and Bound = O(n^3) + O(2^n x (n + H + W)) => still O(2^n x n) in the worst case , the start only changes how much gets pruned

memory : O(n)

---
[[Greedy]]
---

- ranking : for each service , look at every wish : O(n x W) , then sort O(n log n)
- then for each of the n services : copy the configuration O(n) + forced choices O(P x H + n) , at most twice (ON then OFF)

time : O(n x W + n log n + n x (n + P x H))
- usually (P small , H and W = O(n)) => O(n^2)
- worst case (P = n) => O(n^2 x H) = O(n^3)

measured : slope 1.96 => n^2 , matches

memory : O(n) (the ranking + 2 configurations)

---
[[Johnson]]
---

- each step decides at least one service , so at most n steps
- each step looks at up to n undecided services
- for each one : 2 tries (copy O(n) + forced choices O(P x H + n)) + 2 expectedPoints O(W) + 2 totalCost O(n)

time : O(n x n x (n + P x H + W)) = O(n^2 x (n + P x H + W))
- usually => O(n^3)
- worst case (P = n) => O(n^3 x H) = O(n^4)

measured : slope 2.99 => n^3 , matches

memory : O(n) , only a few configurations at the same time

---
Summary
---

| Algorithm                | Time (worst case)     | Time (our instances) | Measured               | Memory | Exact ? |
| ------------------------ | --------------------- | -------------------- | ---------------------- | ------ | ------- |
| Brute Force Iterative    | O(2^n x (n + H + W))  | O(2^n x n)           | x2 per service         | O(n)   | yes     |
| Brute Force Recursive    | O(2^n x (n + H + W))  | O(2^n x n)           | x2 per service         | O(n)   | yes     |
| Branch And Bound         | O(2^n x (n + H + W))  | O(2^n x n)           | about x1.43 per service | O(n)  | yes     |
| Branch and Bound Johnson | O(2^n x (n + H + W))  | O(2^n x n)           | about x1.45 per service | O(n)  | yes     |
| Greedy                   | O(n^2 x H)            | O(n^2)               | slope 1.96             | O(n)   | no      |
| Johnson                  | O(n^3 x H)            | O(n^3)               | slope 2.99             | O(n)   | no      |

memory for all of them is O(n) besides the instance itself (O(n + H + W)) , that's why the memory chart is flat , see [[Plotting]]

the exact ones are all exponential , that's expected : the problem is NP-hard (next part : the proof) , so no one knows a polynomial exact algorithm , the heuristics are polynomial but not always right
