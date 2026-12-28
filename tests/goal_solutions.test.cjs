/* "Show me" moves a figure to its goal. That needs a stored solution for every named goal. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWidgets, defaults, fullState, goalMet, goalReached } = require('../tools/registry.cjs');

const { widgets } = loadWidgets();

test('the stored solution of every named goal meets that goal', () => {
  const missing = [];
  for (const [id, definition] of widgets) {
    for (const [name, goal] of Object.entries(definition.goals || {})) {
      if (goalMet({ named: name }, fullState(definition), definition)) { missing.push(`${id} ${name}: solved at the start`); continue; }
      if (!goalReached({ named: name }, defaults(definition), definition)) missing.push(`${id} ${name}: ${goal.solution ? 'the solution does not meet the goal' : 'no solution'}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('a solution names real parameters and keeps them in range', () => {
  const wrong = [];
  for (const [id, definition] of widgets) {
    for (const [name, goal] of Object.entries(definition.goals || {})) {
      if (!goal.solution) continue;
      const patch = typeof goal.solution === 'function' ? goal.solution(fullState(definition)) : goal.solution;
      for (const [key, value] of Object.entries(patch)) {
        const param = (definition.params || {})[key];
        if (param === undefined) wrong.push(`${id} ${name}: unknown parameter ${key}`);
        else if (typeof value === 'number' && (value < param.min || value > param.max)) wrong.push(`${id} ${name}: ${key} = ${value} is out of range`);
      }
    }
  }
  assert.deepEqual(wrong, []);
});
