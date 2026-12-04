const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

for (const id of ['tutorial-panel','tutorial-progress','tutorial-title','tutorial-copy','tutorial-toggle','tutorial-back','tutorial-next','tutorial-skip']) {
  assert.match(html, new RegExp(`id="${id}"`), `tutorial control ${id} should exist`);
}
for (const topic of ['Learn to move','Walk to a tree','Gather wood','Find a stone deposit','Gather stone','Craft a Shaft','Craft the Furnace','Place the Furnace','Find Iron Ore','Mine Iron Ore','Smelt your Iron','Find Copper Ore','Find Zinc Ore','Reuse the Furnace','Make two more Shafts','Make the Iron Flattener part','Build a Flattener','Press Iron Plates','Make the Blasting Frame','Make the Smokestack','Press Kiln Parts','Build the Blast Burner','Build the Alloy Kiln','Place the Alloy Kiln','Make Brass','Press Brass Plates','Make Brass Channels','Connect the Empty Sea','Build a Chute','Boost the channel flow','Find Voltite','Mine Voltite','Voltite and Accumulators']) {
  assert.ok(game.includes(topic), `tutorial should cover ${topic}`);
}
assert.match(game, /function openTutorial\(\)/);
assert.match(game, /bindButton\('tutorial-next'/);
assert.match(game, /bindButton\('tutorial-skip'/);
assert.match(game, /key === 't'.*openTutorial/);

console.log('FTS tutorial regression tests passed.');
