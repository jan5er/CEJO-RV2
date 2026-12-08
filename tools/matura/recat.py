"""Znova razvrsti naloge v obstoječi JSON (hitro, brez ponovne obdelave PDF-jev)."""
import json, sys
import categorize
p = sys.argv[1]
qs = json.load(open(p, encoding="utf-8"))
for q in qs:
    q["categories"] = categorize.classify(q)
json.dump(qs, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
from collections import Counter
t = Counter(x for q in qs for x in q["categories"]["topics"]); r = Counter(x for q in qs for x in q["categories"]["regions"])
print(len(qs), dict(t)); print(dict(r))
print("no-topic", sum(q["categories"]["topics"]==["drugo"] for q in qs))
