// Quest chain, discovery, experience and the gold route that threads the landmarks together.
import { LANDMARKS, QUESTS, ROADS, landmarkById } from './world-data.js';
import { dist } from './draw-utils.js';

export function createProgress() {
  return {
    questIndex: 0,
    xp: 0,
    level: 1,
    shards: new Set(),
    discovered: new Set(),
    finished: false,
  };
}

export function currentQuest(progress) {
  return progress.finished ? null : QUESTS[progress.questIndex];
}

export function questTarget(progress) {
  const q = currentQuest(progress);
  return q ? landmarkById(q.target) : null;
}

export function addXp(progress, amount) {
  progress.xp += amount;
  const newLevel = 1 + Math.floor(progress.xp / 220);
  const leveled = newLevel > progress.level;
  progress.level = newLevel;
  return leveled;
}

// Returns a completion event when the player reaches the current quest landmark.
export function checkQuestArrival(progress, px, py) {
  const q = currentQuest(progress);
  if (!q) return null;
  const target = landmarkById(q.target);
  if (dist(px, py, target.x, target.y) > 190) return null;
  progress.questIndex += 1;
  if (progress.questIndex >= QUESTS.length) progress.finished = true;
  const leveled = addXp(progress, q.xp);
  return { quest: q, target, leveled, next: currentQuest(progress) };
}

export function checkDiscovery(progress, px, py) {
  for (const lm of LANDMARKS) {
    if (progress.discovered.has(lm.id)) continue;
    if (dist(px, py, lm.x, lm.y) < 330) {
      progress.discovered.add(lm.id);
      const leveled = addXp(progress, 30);
      return { landmark: lm, leveled };
    }
  }
  return null;
}

// Route waypoints from the player to the quest target along the road network:
// Dijkstra over the road graph, with the player and target joined to their nearest junctions,
// so the gold route always follows real roads (over the bridge, around the lake) instead of
// cutting straight across country.
export function routeToTarget(progress, px, py) {
  const target = questTarget(progress);
  if (!target) return [];
  const nodes = [];
  const nodeIndex = new Map();
  const addNode = (x, y) => {
    const key = `${Math.round(x)},${Math.round(y)}`;
    if (!nodeIndex.has(key)) {
      nodeIndex.set(key, nodes.length);
      nodes.push({ x, y, edges: [] });
    }
    return nodeIndex.get(key);
  };
  const link = (a, b) => {
    const w = dist(nodes[a].x, nodes[a].y, nodes[b].x, nodes[b].y);
    nodes[a].edges.push([b, w]);
    nodes[b].edges.push([a, w]);
  };
  for (const road of ROADS) {
    let prev = null;
    for (const [x, y] of road) {
      const idx = addNode(x, y);
      if (prev !== null && prev !== idx) link(prev, idx);
      prev = idx;
    }
  }
  // junctions where roads meet are drawn a few paces apart; link near nodes into one network
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (dist(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y) < 95) link(i, j);
    }
  }
  const start = addNode(px, py);
  const goal = addNode(target.x, target.y);
  const joinNearest = (from, fx, fy) => {
    const near = nodes
      .map((n, i) => [dist(fx, fy, n.x, n.y), i])
      .filter(([, i]) => i !== from && i !== start && i !== goal)
      .sort((a, b) => a[0] - b[0])
      .slice(0, 6);
    for (const [, i] of near) link(from, i);
  };
  joinNearest(start, px, py);
  joinNearest(goal, target.x, target.y);
  const distTo = new Array(nodes.length).fill(Infinity);
  const cameFrom = new Array(nodes.length).fill(-1);
  const visited = new Set();
  distTo[start] = 0;
  for (;;) {
    let current = -1, bestDist = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      if (!visited.has(i) && distTo[i] < bestDist) { bestDist = distTo[i]; current = i; }
    }
    if (current === -1 || current === goal) break;
    visited.add(current);
    for (const [next, w] of nodes[current].edges) {
      if (distTo[current] + w < distTo[next]) {
        distTo[next] = distTo[current] + w;
        cameFrom[next] = current;
      }
    }
  }
  const points = [];
  for (let at = goal; at !== -1; at = cameFrom[at]) points.unshift([nodes[at].x, nodes[at].y]);
  if (points.length < 2) return [[px, py], [target.x, target.y]];
  return points.filter((p, i) => i === 0 || dist(p[0], p[1], points[i - 1][0], points[i - 1][1]) > 45);
}

export function routeLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += dist(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]);
  return total;
}
