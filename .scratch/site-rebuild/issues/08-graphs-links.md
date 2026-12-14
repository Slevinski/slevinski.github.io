# 08: Explore entry graphs and supporting links

**What to build:** A reader can use a saved graph or links view, follow a node to its slide and open the resources collected for that entry.

**Blocked by:** 07 Resume a presentation at the exact slide

**Status:** ready-for-agent

**Type:** Mechanical (good for `-p quick`)

- [ ] Where an entry has a graph, preserve the starting node, usable node navigation and correspondence with the selected slide. Honor saved view and slide combinations.
- [ ] Collect the links on the entry and its slides. Preserve labels, resolve relative destinations, and open embedded Legacy Links in the right context.
- [ ] Test every applicable `graph` and `links` address, including forwarded aliases. Verify a node-to-slide round trip where provided, a working resource and the absence of empty controls on entries without those resources.
