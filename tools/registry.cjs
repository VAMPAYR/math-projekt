// Loads every registered widget and lab without a browser, for the catalog and the lesson checker.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const list = folder => (fs.existsSync(path.join(root, folder))
  ? fs.readdirSync(path.join(root, folder)).filter(name => name.endsWith('.js')).map(name => `${folder}/${name}`)
  : []);

// Returns { widgets: Map(id -> definition with .file), problems: [text] }.
function loadWidgets() {
  const widgets = new Map();
  const problems = [];
  const context = { console, setTimeout: () => 0, clearTimeout: () => {}, requestAnimationFrame: () => 0, cancelAnimationFrame: () => {} };
  context.window = context;
  vm.createContext(context);
  const run = file => vm.runInContext(read(file), context, { filename: file });
  // The real SDK supplies helpers that widget files may call while they load.
  ['js/sdk/motion_kit.js', 'js/sdk/figure.js', 'js/sdk/widgets.js', 'js/sdk/lab3d.js', 'js/sdk/mini_python.js', 'js/sdk/code_lab.js'].forEach(file => {
    try { run(file); } catch (error) { problems.push(`${file}: ${error.message}`); }
  });
  const sdk = context.MathWidgets || {};
  let current = '';
  context.MathWidgets = Object.assign(Object.create(sdk), {
    register(definition) {
      if (!definition || !definition.id) { problems.push(`${current}: a widget has no id`); return definition; }
      if (widgets.has(definition.id)) problems.push(`${current}: "${definition.id}" is already registered by ${widgets.get(definition.id).file}`);
      widgets.set(definition.id, Object.assign({ file: current }, definition));
      return definition;
    }
  });
  for (const file of [...list('js/widgets'), ...list('js/labs')]) {
    current = file;
    try { run(file); } catch (error) { problems.push(`${file}: ${error.message}`); }
  }
  return { widgets, problems };
}

function defaults(definition) {
  const state = {};
  for (const [key, param] of Object.entries(definition.params || {})) {
    state[key] = param && typeof param === 'object' && 'default' in param ? param.default : param;
  }
  return state;
}

function fullState(definition, patch) {
  const state = Object.assign(defaults(definition), patch || {});
  if (typeof definition.derive !== 'function') return state;
  return Object.assign({}, definition.derive(state) || {}, state);
}

// Evaluates a goal in the form described by docs/widget-sdk.md section 3.
function goalMet(goal, state, definition) {
  if (!goal) return false;
  if (goal.all) return goal.all.every(part => goalMet(part, state, definition));
  if (goal.any) return goal.any.some(part => goalMet(part, state, definition));
  if (goal.named) {
    const named = (definition.goals || {})[goal.named];
    if (!named) return false;
    return typeof named.check === 'function' ? !!named.check(state) : goalMet(named.goal || named, state, definition);
  }
  const value = state[goal.state];
  if ('near' in goal) return typeof value === 'number' && Math.abs(value - goal.near) <= (goal.tolerance || 0) + 1e-9;
  if ('between' in goal) return typeof value === 'number' && value >= goal.between[0] && value <= goal.between[1];
  return value === goal.is;
}

// The parameter values that "Show me" gives the figure. `state` is the full state before the walkthrough.
function goalState(goal, state, definition) {
  if (goal.all) return Object.assign({}, ...goal.all.map(part => goalState(part, state, definition)));
  if (goal.any) return goalState(goal.any[0], state, definition);
  if (goal.named) {
    const named = (definition.goals || {})[goal.named] || {};
    const solution = typeof named.solution === 'function' ? named.solution(state) : named.solution;
    return solution || (named.goal && goalState(named.goal, state, definition)) || {};
  }
  if ('near' in goal) return { [goal.state]: goal.near };
  if ('between' in goal) return { [goal.state]: (goal.between[0] + goal.between[1]) / 2 };
  return { [goal.state]: goal.is };
}

// True when the walkthrough brings the figure from `params` to the goal.
function goalReached(goal, params, definition, solution) {
  const wanted = solution || goalState(goal, fullState(definition, params), definition);
  // The page can set parameters only. A derived value in the patch would pass here and move nothing there.
  const patch = Object.fromEntries(Object.entries(wanted).filter(([key]) => key in (definition.params || {})));
  return goalMet(goal, fullState(definition, Object.assign({}, params, patch)), definition);
}

module.exports = { root, read, loadWidgets, defaults, fullState, goalMet, goalState, goalReached };
