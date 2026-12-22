
in main.cpp
```cpp
const Instance instance = parseInstance(readFile(argv[1]));
```

this reads the file that has the input (as json)

Instance : 

```cpp
struct Literal {
    int service = 0;
    bool enabled = false;
};

using Clause = std::vector<Literal>;

struct Service {
    std::string name;
    long long cost = 0;
};

struct Wish {
    Clause clause;
    long long points = 0;
};

struct Instance {
    std::vector<Service> services;
    long long budget = 0;
    std::vector<Clause> rules;
    std::vector<Wish> wishes;
};
```

the Variable is the service (X1) , a Literal is the variable + if it's on or off (X1 or NOT X1) , so it has the number of the service (starts from 0) , and if it's on or off
Clause is a list of Literals with OR between them
Example : 

F = C1 AND C2 AND C3 AND C4
C1 = X1 OR X2 
C2 = X3 OR X4 
C3 = X5 OR X1 
C4 = NOT X2 OR X1

(X1 is service 0 in the code , X2 is service 1 ...)

Example with NOT : "VPN requires Firewall" = NOT VPN OR Firewall , this is why a Literal needs "enabled"

F is only the rules (they all have to be satisfied) , the budget is a separate condition , and the wishes don't have to be satisfied , they just give points


Service has a Name ex: "VPN" , and a cost to activate it 

a Wish is a clause with a reward (points to get)

Instance is a list of services, a budget , a list of Clauses (hard rules) and a list of wishes

---
if / then in the JSON
---

in the JSON , a clause is written with "if" and "then" , and parseClause turns them into literals :

```cpp
for (int service : parseNames(object, "if", positions, location)) {
    clause.push_back({service, false});
}
for (int service : parseNames(object, "then", positions, location)) {
    clause.push_back({service, true});
}
```

"if" => NOT X (enabled = false) , "then" => X (enabled = true) , because A => B is the same as NOT A OR B

| JSON                                    | Clause              |
| --------------------------------------- | ------------------- |
| {"if": ["VPN"], "then": ["Firewall"]}   | NOT VPN OR Firewall |
| {"then": ["X1", "X2"]}                  | X1 OR X2            |
| {"if": ["A", "B"]}                      | NOT A OR NOT B (can't both be on) |

the algorithms only see the literals , the if / then is gone after reading

a rule can also have a "formula" (text) , the website uses it to show many clauses as one rule , and the solver ignores it

---
After reading the instance 
We start a timer for the solve [[Performance and Complexity]]
to use it for plotting and for performance metrics

---
After starting the timer , we call the solve that changes based on the input of the user (the second word of the command)
Exact : Brute Force ([[Brute Force Recursive]] and [[Brute Force Iterative]]) , [[Branch and Bound]] , [[Branch and Bound Johnson]] (bnb-johnson)
Heuristics : [[Greedy]] , [[Johnson]]
