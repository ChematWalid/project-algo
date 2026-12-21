We first sort the services , best deal first , based on : 

points per cost = sum of the points of the wishes that want it ON ÷ its cost

this order is calculated ONCE and never changes , then we go down the list and never go back on a choice

```cpp
Configuration configuration(instance.services.size(), Choice::Undecided);
if (!applyForcedChoices(instance, configuration)) {      // forced choices 1
    return {};
}
for (const RankedService& ranked : rankServices(instance)) {
    if (configuration[ranked.service] != Choice::Undecided) {
        continue;
    }
    if (!decideService(instance, ranked, configuration)) {   // forced choices 2
        return {};
    }
}
return makeResult(instance, configuration);
```

In forced choices 1 , we apply the forced choices that are gotten from the rules , for example (Firewall must be ON) ,
this means that some of the Variables are already decided what values they are , we keep doing this until no more variables change any more , it returns false if a rule is broken or if we went over budget : 


```cpp
bool applyForcedChoices(const Instance& instance, Configuration& configuration) {
    bool somethingChanged = true;
    while (somethingChanged) {
        somethingChanged = false;
        for (const Clause& rule : instance.rules) {
            if (isSatisfied(rule, configuration)) {
                continue;
            }
            const Clause undecided = undecidedLiterals(rule, configuration);
            if (undecided.empty()) {
                return false;
            }
            if (undecided.size() == 1) {
                makeTrue(undecided.front(), configuration);
                somethingChanged = true;
            }
        }
    }
    return totalCost(instance, configuration) <= instance.budget;
}
```


then we go through the ranked services one by one , we skip the ones that are already decided (forced earlier) , and for each one left we CHOOSE ON or OFF , and after each choice we apply what it forces (forced choices 2) , for example VPN ON => Firewall ON

forced choices 1 : come from the rules alone , before choosing anything
forced choices 2 : come from the rules + the choice we just made


```cpp
bool decideService(const Instance& instance, const RankedService& ranked,
                   Configuration& configuration) {
    const bool enableFirst = ranked.pointsPerCost > 0;
    for (bool enabled : {enableFirst, !enableFirst}) {
        Configuration attempt = configuration;
        if (applyChoice(instance, {ranked.service, enabled}, attempt)) {
            configuration = attempt;
            return true;
        }
    }
    return false;
}
```

this tries ON and OFF for the service (ON first if it gives points , otherwise OFF first so we don't pay for something useless) , and goes with the first one that doesn't break any rule and doesn't go over budget , we return true

attempt is a copy , so if a choice isn't possible , everything that it forced is undone too

if neither works , we return false and greedy gives up , a solution might still exist , but greedy never goes back on its previous choices

---
Example
---

budget = 130 , rule : VPN requires Firewall (NOT VPN OR Firewall)

1 - rank the services

| Service  | Points | Cost | Points per cost | Rank |
| -------- | ------ | ---- | --------------- | ---- |
| VPN      | 12     | 40   | 0.30            | 1    |
| Backup   | 5      | 35   | 0.14            | 2    |
| IDS      | 8      | 70   | 0.11            | 3    |
| Firewall | 0      | 60   | 0               | 4    |

2 - forced choices 1 : no rule forces anything alone , so nothing changes

3 - go down the list

| Turn | Service  | Choice                             | Forced by it    | Cost after |
| ---- | -------- | ---------------------------------- | --------------- | ---------- |
| 1    | VPN      | ON                                 | Firewall ON | 100        |
| 2    | Backup   | ON ? 100 + 35 = 135 > 130 , so OFF | nothing         | 100        |
| 3    | IDS      | ON ? 100 + 70 = 170 > 130 , so OFF | nothing         | 100        |
| 4    | Firewall | already decided , skip             | nothing         | 100        |

4 - compare with the best solution

|                            | Services ON    | Cost | Points |
| -------------------------- | -------------- | ---- | ------ |
| Greedy                     | VPN + Firewall | 100  | 12     |
| Best ([[Branch And Bound]]) | IDS + Backup   | 105  | 13 |

greedy got tricked because VPN looks cheap (40) , but it really costs 100 because it needs the Firewall , and the ranking doesn't know that

so greedy is fast , but it doesn't always find the best solution , or even a solution

---

Greedy made two mistakes: it thought VPN costs 40 when it really costs 100, and it ranked the services only once. [[Johnson]] fixes both.