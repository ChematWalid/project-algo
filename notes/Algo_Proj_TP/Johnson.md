Johnson gives each undecided service a probability of 1/2 of being ON (like flipping a coin) , meaning that if there was a wish : (VPN or IDS) , if both VPN and IDS are undecided , the probability of this wish being satisfied is 3/4 (the probability of it not being satisfied is 1/4 because only ONE combination won't satisfy it : both OFF)

to decide , johnson compares the average with the service ON and with it OFF , the average is the average TOTAL points over every possible way of deciding the services that are still undecided

this is only an ESTIMATE to compare choices , it ignores the budget and the rules , so it's not the real final score

---
Why 1/2 and 3/4
---

wish "IDS" worth 8 , IDS undecided :

| IDS | Satisfied ? |
| --- | ----------- |
| ON  | yes         |
| OFF | no          |

satisfied 1 time out of 2 => worth 1/2 x 8 = 4 points on average

wish "VPN or IDS" worth 8 , both undecided :

| VPN | IDS | Satisfied ? |
| --- | --- | ----------- |
| ON  | ON  | yes         |
| ON  | OFF | yes         |
| OFF | ON  | yes         |
| OFF | OFF | no          |

satisfied 3 times out of 4 => worth 3/4 x 8 = 6 points on average

with more undecided services it goes 7/8 , 15/16 ... because only "all of them wrong" fails it

once a service is decided , its coin disappears :
- VPN ON => the wish is sure => worth 8
- VPN OFF => only IDS's coin is left => worth 1/2 x 8 = 4

---
Example 1 : average with ON and OFF
---

services VPN , IDS , Backup , wishes : "VPN or IDS" worth 8 , "Backup" worth 5

VPN ON , IDS and Backup undecided , 4 possible endings :

| IDS | Backup | "VPN or IDS" | "Backup" | Total |
| --- | ------ | ------------ | -------- | ----- |
| ON  | ON     | 8            | 5        | 13    |
| ON  | OFF    | 8            | 0        | 8     |
| OFF | ON     | 8            | 5        | 13    |
| OFF | OFF    | 8            | 0        | 8     |

average = (13 + 8 + 13 + 8) / 4 = 10.5

VPN OFF :

| IDS | Backup | "VPN or IDS" | "Backup" | Total |
| --- | ------ | ------------ | -------- | ----- |
| ON  | ON     | 8            | 5        | 13    |
| ON  | OFF    | 8            | 0        | 8     |
| OFF | ON     | 0            | 5        | 5     |
| OFF | OFF    | 0            | 0        | 0     |

average = (13 + 8 + 5 + 0) / 4 = 6.5

so turning VPN ON gains 10.5 - 6.5 = 4 points on average , not 8 , because even with VPN OFF , IDS might still satisfy the wish (greedy would give VPN the full 8)

the 1/2 and 3/4 are a SHORTCUT for these tables , listing every ending would be 2^n rows (as slow as brute force) , so the code calculates each wish alone and adds them up , it gives the same average :

|         | "VPN or IDS"          | "Backup"        | Total    |
| ------- | --------------------- | --------------- | -------- |
| VPN ON  | sure : 8              | 1/2 x 5 = 2.5   | 10.5 |
| VPN OFF | needs IDS : 1/2 x 8 = 4 | 1/2 x 5 = 2.5 | 6.5  |

---
Profit
---

profit = extra average points / extra cost (ON compared to OFF , including what each one forces)

- no extra points => profit 0 or negative => it will be turned OFF
- extra points for no extra cost => free points => best possible profit

---
The code
---

```cpp
Result solveJohnson(const Instance& instance) {
    Configuration configuration(instance.services.size(), Choice::Undecided);
    if (!applyForcedChoices(instance, configuration)) {
        return {};
    }
    while (!isComplete(configuration)) {
        const Decision decision = chooseNextDecision(instance, configuration);
        if (!decision.found) {
            return {};
        }
        configuration = decision.configuration;
    }
    return makeResult(instance, configuration);
}
```

starts like [[Greedy]] (forced choices 1) , but instead of going down a fixed list , it asks "what's the best next decision ?" until everything is decided

```cpp
const Outcome enabled = tryChoice(instance, {service, true}, configuration);
const Outcome disabled = tryChoice(instance, {service, false}, configuration);
```

for EACH undecided service , it tries ON and OFF on a copy (with the forced choices) , 4 cases :

| ON possible ? | OFF possible ? | What happens                      |
| ------------- | -------------- | --------------------------------- |
| no            | no             | stuck => johnson gives up         |
| no            | yes            | MUST be OFF => take it right away |
| yes           | no             | MUST be ON => take it right away  |
| yes           | yes            | calculate the profit , keep the best |

then the best one is turned ON if its profit is > 0 , otherwise OFF

```cpp
double chanceOfBeingSatisfied(const Clause& clause, const Configuration& configuration) {
    if (isSatisfied(clause, configuration)) {
        return 1;
    }
    double chanceOfFailing = 1;
    for (Literal literal : clause) {
        if (configuration[literal.service] == Choice::Undecided) {
            chanceOfFailing /= 2;
        }
    }
    return 1 - chanceOfFailing;
}
```

this is the coin flip : a wish fails only if EVERY undecided literal goes wrong , so each one halves the chance of failing , if nothing is undecided and it's not satisfied , the chance of failing stays 1 => worth 0

expectedPoints adds up points x chance for every wish

---
Example 2 : the full run
---

budget = 130 , rule : VPN requires Firewall , wishes : VPN 12 , IDS 8 , Backup 5

here every wish has one service , so ON = full points and OFF = 0 , the difference with greedy is the REAL cost (VPN ON forces Firewall ON , so it costs 100 and not 40)

step 1 , nothing decided :

| Service  | Extra points | Extra cost             | Profit    |
| -------- | ------------ | ---------------------- | --------- |
| Firewall | 6            | 60                     | 0.10      |
| VPN      | 12           | 100 (with Firewall)    | 0.12      |
| IDS      | 8            | 70                     | 0.114     |
| Backup   | 5            | 35                     | 0.143 |

(Firewall gains 6 because with it OFF , VPN is forced OFF too , which loses VPN's 1/2 x 12)

then it recalculates everything after each decision :

| Step | Firewall              | VPN                        | IDS       | Backup    | Decision          |
| ---- | --------------------- | -------------------------- | --------- | --------- | ----------------- |
| 1    | 0.10                  | 0.12                       | 0.114     | 0.143 | Backup ON (35)    |
| 2    | 0.10                  | can't be ON (135 > 130)    | 0.114     | -         | VPN OFF           |
| 3    | 0                     | -                          | 0.114 | -         | IDS ON (105)      |
| 4    | can't be ON (165 > 130) | -                        | -         | -         | Firewall OFF      |

result : IDS + Backup , cost 105 , 13 points => the best solution (greedy got 12)

- step 2 : when only one option is possible , it's taken right away , no comparing
- step 3 : Firewall's profit dropped from 0.10 to 0 , because with VPN OFF nothing needs it , greedy's fixed ranking could never notice that

---
Johnson vs Greedy
---

|                       | [[Greedy]]          | Johnson                          |
| --------------------- | ------------------- | -------------------------------- |
| Ranking               | once                | again before EVERY decision      |
| Cost used             | the service alone   | the service + what it forces     |
| Points used           | full points of each wish | average gain (others may satisfy it) |
| Goes back on a choice | no                  | no                               |
| Always the best ?     | no                  | no                               |
| Speed                 | very fast           | slower (tries ON and OFF for every service at every step) |

on 5000 small random tests : greedy found the best 74% of the time , johnson 94%

johnson is NOT exact : the averages ignore the budget and the rules , and it never goes back on a choice , so it can miss the best solution , or get stuck and find nothing even if a solution exists
