import { dialogue } from '../src/data/dialogue.ts';
import { SCENE_OBJECTS } from '../src/data/objects.ts';
import type { DialogueNode } from '../src/data/types.ts';

const ids = new Set(Object.keys(dialogue.nodes));
const errors: string[] = [];
const warnings: string[] = [];
const targets: Array<[string, string]> = [];

const allNodes = Object.values(dialogue.nodes) as DialogueNode[];
for (const node of allNodes) {
  if (node.next) targets.push([node.id, node.next]);
  for (const c of node.choices ?? []) {
    if (c.next) targets.push([node.id, c.next]);
    if (c.id && (node.choices ?? []).filter((x) => x.id === c.id).length > 1) {
      errors.push('duplicate choice id: ' + c.id + ' in ' + node.id);
    }
  }
}

for (const node of allNodes) {
  if (!node.next && !(node.choices?.length) && !node.ending) {
    errors.push('dead end without next/choices/ending: ' + node.id);
  }
}

for (const [from, to] of targets) {
  if (to !== '@return' && !ids.has(to)) errors.push(from + ' -> missing node ' + to);
}

const hooks = SCENE_OBJECTS.filter((o) => o.hook).map((o) => o.hook!);
for (const h of hooks) if (!ids.has(h)) errors.push('missing object hook node: ' + h);

const seen = new Set<string>();
const stack = [dialogue.start, ...hooks];
if (dialogue.nodes.back_to_topic) stack.push('back_to_topic');
while (stack.length) {
  const id = stack.pop()!;
  if (seen.has(id) || !ids.has(id)) continue;
  seen.add(id);
  const n = dialogue.nodes[id];
  if (!n) continue;
  if (n.next && n.next !== '@return') stack.push(n.next);
  for (const c of n.choices ?? []) if (c.next && c.next !== '@return') stack.push(c.next);
}
for (const id of ids) if (!seen.has(id)) warnings.push('unreachable node: ' + id);

const setFlags = new Set<string>();
const reqFlags = new Set<string>();
for (const o of SCENE_OBJECTS) for (const f of o.flags ?? []) setFlags.add(f);
for (const n of allNodes) {
  for (const f of n.sets ?? []) setFlags.add(f);
  for (const c of n.choices ?? []) {
    for (const f of c.sets ?? []) setFlags.add(f);
    const req = c.requires;
    if (!req) continue;
    for (const f of req.flags ?? []) reqFlags.add(f);
    for (const f of req.anyFlags ?? []) reqFlags.add(f);
  }
}
for (const f of reqFlags) if (!setFlags.has(f)) warnings.push('flag required but never set: ' + f);

for (const n of allNodes) {
  for (const c of n.choices ?? []) {
    const req = c.requires;
    if (!req) continue;
    const positive = (req.flags?.length ?? 0) + (req.anyFlags?.length ?? 0) + (req.examined?.length ?? 0) + (req.pages?.length ?? 0);
    if (positive > 0 && !c.lockHint && !c.once) warnings.push('locked choice without lockHint: ' + n.id + ' / ' + c.text.slice(0, 50));
  }
}

const endings = allNodes.filter((n) => n.ending).map((n) => n.ending);
console.log('nodes:', ids.size, 'reachable:', seen.size, 'hooks:', hooks.length);
console.log('endings:', endings.join(', '));
console.log('flags:', setFlags.size, 'required:', reqFlags.size);
if (warnings.length) console.log('\nWARNINGS:\n' + [...new Set(warnings)].join('\n'));
if (errors.length) {
  console.log('\nERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('\nDialogue graph OK.');