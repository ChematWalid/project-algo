# Test files for the web app

Open https://chematwalid.github.io/project-algo/, go to **Problem**, click **Import** (or drop the file on the page) and pick one of these files.

## showcase.json — 8 services, budget 200

Every feature of the app on one small problem.

| Tab | What to look at |
|---|---|
| Problem | Each kind of rule: "if A then B", "if A and B then C", "at least one of", "can't both be on", and rule 6 `Cloud -> Backup & SSO`, a formula kept as one rule made of 2 clauses. Switch **Pickers / Formula** to edit rules as lists or as logic formulas (`!`, `&`, `\|`, `->`, parentheses). |
| Graph | Rules on the left, services in the middle, wishes on the right. Boxes can be dragged or moved with the arrow keys. After solving, chosen services and earned wishes are highlighted. |
| Solve | Branch and Bound finds 29 points for 185 of 200: Backup, Antivirus, Monitoring, Cloud, SSO. It cuts branches by budget, by rules and by the bound. |
| Compare | **Run all**: the four exact methods find 29; Johnson finds 19 and Greedy 15, so the gap column shows how far the heuristics fall short. |
| Search tree | 101 steps of Branch and Bound. Use ← → to step, Space to play, Home / End to jump. |

## large-30-services.json — 30 services

How the methods scale.

- **Compare**: Branch and Bound finds 206 points in a few milliseconds. Brute force has 2^30 (about a billion) choices, so it stops at the time limit set in **Solve**. Johnson finds 205 and Greedy 187.
- **Search tree**: drawn only up to 10 services, so this tab explains why it can't draw this one.
