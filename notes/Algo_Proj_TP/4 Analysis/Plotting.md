How we measure
---

- 80 random instances , 5 per size , from 5 to 1000 services , made by experiments/generate_instances.py (same seeds => same files for everyone)
- each instance : one rule per service (55% "A requires B" , 30% "A and B can't be together" , 10% "A and B together require C" , 5% "at least one of A , B") , budget = 40% of the total cost , wishes on about 70% of the services
- the timer is only around the solve (not reading the file) , and fast runs are repeated until 50 ms passed , then we divide (one run alone is too noisy)
- limits : 10 s per run for the exact ones , 60 s for the heuristics , brute force only up to 20 services
- every point is the MEDIAN of the 5 instances of that size

experiments/run_benchmarks.py runs everything and saves results/benchmark.csv , experiments/plot_results.py draws the charts (copied here in plots/)

---
1 - Exact algorithms : time
---

![[1_time_exact.png]]

- both brute forces : x32 every 5 services = 2^5 , so it doubles with each service , exactly 2^n
- [[Branch And Bound]] is about 27 times faster than brute force at 20 services , and still solves 40 services in about 1.2 s , but at 50 , 4 of the 5 instances hit the 10 s limit
- [[Branch and Bound Johnson]] is SLOWER for small instances (running Johnson costs more than it saves) , it only helps a bit at 30 and 35 services (9-15% faster) , and not at all at 40
- the y axis is a log scale : a straight line = exponential growth

---
2 - Heuristics : time
---

![[2_time_heuristics.png]]

both axes are log scales , so the SLOPE of the line is the power of n :

| Algorithm   | 100 => 1000 services | Slope | So          |
| ----------- | -------------------- | ----- | ----------- |
| [[Greedy]]  | x92                  | 1.96  | about n^2   |
| [[Johnson]] | x987                 | 2.99  | about n^3   |

10 times more services => 10^2 = 100 times slower for n^2 , 10^3 = 1000 times slower for n^3

at 1000 services : greedy 14 ms , johnson 29 s

---
3 - Nodes visited
---

![[3_nodes.png]]

- brute force recursive visits the WHOLE tree : 2^(n+1) - 1 nodes (2 097 151 at 20 services)
- branch and bound grows like about 1.43^n instead of 2^n
- at 40 services it visits 5 million nodes out of 2 200 billion , so 0.0002% of the tree
- nodes don't depend on the computer , so they compare the algorithms more fairly than time

---
4 - Heuristics : quality
---

![[4_quality.png]]

left : average gap to the optimum , only where an exact algorithm found it (up to 40 services , and 1 instance at 50)
- johnson : 0 to 7% from the best
- greedy : up to 27% from the best , and it found NOTHING on 2 instances that had a solution (the chart counts them as a 100% gap , without them its worst average is 14%)

right : % of instances where they found an answer
- from 50 services , the exact algorithms (almost) never finish , so we DON'T KNOW if every instance has a solution
- greedy has no answer on 25 instances , 22 of them are real misses (johnson or an exact algorithm found a solution there) , the 3 others are the ones below
- johnson has no answer on 3 instances (400 and 500 services) , greedy found nothing there either , so maybe they have no solution at all

with only 5 instances per size , the lines zigzag , so read them as trends

---
5 - Memory
---

![[5_memory.png]]

all six lines overlap at about 15 MB , that's the program itself , the algorithms only keep a few lists of size n (a few KB) , so it doesn't grow , see [[Performance and Complexity]]

this measures the whole process , so it can't show the memory of each algorithm alone
