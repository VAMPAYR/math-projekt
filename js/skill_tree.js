/* ============================================================
   SKILL TREE: Interactive learning-path progression view.
   Zero dependencies, exposes window.SkillTree.
   Strictly isolates topics by composite key moduleId::topicId.
   ============================================================ */
const SkillTree = (() => {
  const FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'due', label: 'Due' },
    { id: 'recommended', label: 'Recommended' },
    { id: 'unexplored', label: 'Unexplored' }
  ];

  function escHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escJsArg(value) {
    return String(value == null ? '' : value)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/</g, '\\x3c')
      .replace(/>/g, '\\x3e')
      .replace(/"/g, '&quot;');
  }

  function normalizeMastery(raw) {
    const val = raw && typeof raw === 'object' ? raw.score : raw;
    if (!Number.isFinite(val)) return 0;
    return Math.max(0, Math.min(100, Math.round(val)));
  }

  function normalizeNextSteps(nextSteps) {
    const keys = new Set();
    if (!Array.isArray(nextSteps)) return keys;
    nextSteps.forEach(step => {
      if (typeof step === 'string' && step.includes('::')) {
        keys.add(step);
      } else if (step && typeof step === 'object' && step.moduleId && step.topicId) {
        keys.add(`${step.moduleId}::${step.topicId}`);
      }
    });
    return keys;
  }

  function nodeMatchesFilter(node, filter) {
    if (filter === 'due') return node.dueCount > 0;
    if (filter === 'recommended') return !!node.recommended;
    if (filter === 'unexplored') return !node.completed && node.mastery === 0;
    return true;
  }

  function getStatusMeta(node) {
    if (node.mastery >= 100) return { key: 'mastered', label: 'Mastered' };
    if (node.dueCount > 0) return { key: 'due', label: `Due (${node.dueCount})` };
    if (node.recommended) return { key: 'recommended', label: 'Next' };
    if (node.completed) return { key: 'completed', label: 'Done' };
    if (node.mastery > 0) return { key: 'in-progress', label: `${node.mastery}%` };
    return { key: 'unexplored', label: '0%' };
  }

  function buildGraph(modules, paths, opts = {}) {
    const safeModules = Array.isArray(modules) ? modules : [];
    const getMastery = typeof opts.getMastery === 'function' ? opts.getMastery : () => 0;
    const isComplete = typeof opts.isComplete === 'function' ? opts.isComplete : () => false;
    const getDueCountForTopic = typeof opts.getDueCountForTopic === 'function' ? opts.getDueCountForTopic : () => 0;
    const recommendedKeys = normalizeNextSteps(opts.nextSteps);

    const rawStages = paths && typeof paths.availableStages === 'function'
      ? (paths.availableStages(safeModules) || [])
      : [];

    const nodesByKey = new Map();
    const stages = rawStages.map(stage => {
      const nodes = (stage.items || []).map(item => {
        const key = `${item.moduleId}::${item.topicId}`;
        const mastery = normalizeMastery(getMastery(item.topicId, item.moduleId));
        const completed = !!isComplete(item.moduleId, item.topicId);
        const rawDue = getDueCountForTopic(item.topicId, item.moduleId);
        const dueCount = Number.isFinite(rawDue) && rawDue > 0 ? Math.floor(rawDue) : 0;
        const recommended = recommendedKeys.has(key);

        const links = paths && typeof paths.connections === 'function'
          ? (paths.connections(safeModules, item.moduleId, item.topicId) || [])
          : [];
        const prereqList = links.filter(link => link && link.direction === 'Build on this idea');
        const appList = links.filter(link => link && link.direction === 'Apply this idea');

        const node = {
          key,
          moduleId: item.moduleId,
          topicId: item.topicId,
          moduleTitle: item.moduleTitle || item.moduleId,
          topicTitle: item.topicTitle || item.topicId,
          note: item.note || '',
          mastery,
          completed,
          dueCount,
          recommended,
          prereqs: {
            count: prereqList.length,
            titles: prereqList.map(link => link.topicTitle || link.topicId)
          },
          apps: {
            count: appList.length,
            titles: appList.map(link => link.topicTitle || link.topicId)
          }
        };
        node.status = getStatusMeta(node).key;
        if (!nodesByKey.has(key)) nodesByKey.set(key, node);
        return node;
      });
      return {
        title: stage.title || '',
        description: stage.description || '',
        nodes
      };
    });

    const uniqueNodes = Array.from(nodesByKey.values());
    const mastered = uniqueNodes.filter(n => n.mastery >= 100).length;
    const completed = uniqueNodes.filter(n => n.completed).length;
    const due = uniqueNodes.filter(n => n.dueCount > 0).length;
    const recommended = uniqueNodes.filter(n => n.recommended).length;
    const unexplored = uniqueNodes.filter(n => !n.completed && n.mastery === 0).length;
    const remaining = uniqueNodes.filter(n => !n.completed && n.mastery < 100).length;

    return {
      stages,
      nodes: uniqueNodes,
      summary: {
        total: uniqueNodes.length,
        mastered,
        completed,
        due,
        recommended,
        unexplored,
        remaining
      }
    };
  }

  function renderNode(node, navigateFn) {
    const meta = getStatusMeta(node);
    const modArg = escJsArg(node.moduleId);
    const topicArg = escJsArg(node.topicId);
    const prereqText = node.prereqs.count > 0 ? `${node.prereqs.count} prereq` : '0 prereq';
    const appText = node.apps.count > 0 ? `${node.apps.count} next` : '0 next';
    const ariaParts = [
      node.topicTitle,
      node.moduleTitle,
      meta.label,
      `${node.mastery}% mastery`
    ].join(', ');

    return `<button type="button" class="skill-node skill-node-${meta.key}" data-key="${escHtml(node.key)}" aria-label="${escHtml(ariaParts)}" onclick="${navigateFn}('${modArg}','${topicArg}')">
      <div class="skill-node-top">
        <span class="skill-node-title">${escHtml(node.topicTitle)}</span>
        <span class="skill-node-badge skill-badge-${meta.key}">${escHtml(meta.label)}</span>
      </div>
      <div class="skill-node-module">${escHtml(node.moduleTitle)}</div>
      <div class="skill-node-bar" role="progressbar" aria-valuenow="${node.mastery}" aria-valuemin="0" aria-valuemax="100">
        <div class="skill-node-fill" style="width:${node.mastery}%"></div>
      </div>
      <div class="skill-node-meta">
        <span>${prereqText}</span>
        <span>${appText}</span>
      </div>
    </button>`;
  }

  function render(modules, paths, filter = 'all', opts = {}) {
    const activeFilter = FILTERS.some(f => f.id === filter) ? filter : 'all';
    const filterFn = typeof opts.onFilter === 'string' && opts.onFilter.trim()
      ? opts.onFilter.trim()
      : 'MathEngine.showSkillTree';
    const navigateFn = typeof opts.onNavigate === 'string' && opts.onNavigate.trim()
      ? opts.onNavigate.trim()
      : 'MathEngine.navigateTo';

    const graph = buildGraph(modules, paths, opts);
    const { summary } = graph;

    const filterHtml = FILTERS.map(f => {
      const pressed = f.id === activeFilter;
      return `<button type="button" class="skill-filter-btn${pressed ? ' active' : ''}" data-filter="${f.id}" aria-pressed="${pressed ? 'true' : 'false'}" onclick="${filterFn}('${f.id}')">${escHtml(f.label)}</button>`;
    }).join('');

    const stagesHtml = graph.stages.map(stage => {
      const visible = stage.nodes.filter(node => nodeMatchesFilter(node, activeFilter));
      if (!visible.length) return '';
      return `<section class="phase-section skill-tree-stage">
        <h3>${escHtml(stage.title)}</h3>
        ${stage.description ? `<p class="phase-subtitle">${escHtml(stage.description)}</p>` : ''}
        <div class="skill-tree-grid">
          ${visible.map(node => renderNode(node, navigateFn)).join('')}
        </div>
      </section>`;
    }).join('');

    return `<div class="skill-tree" data-filter="${activeFilter}">
      <div class="skill-tree-summary" aria-label="Skill tree summary">
        <div class="skill-summary-stat"><strong>${summary.mastered}</strong><span>Mastered</span></div>
        <div class="skill-summary-stat"><strong>${summary.completed}</strong><span>Completed</span></div>
        <div class="skill-summary-stat"><strong>${summary.due}</strong><span>Due</span></div>
        <div class="skill-summary-stat"><strong>${summary.remaining}</strong><span>Remaining</span></div>
      </div>
      <div class="skill-tree-filters" role="group" aria-label="Filter skill tree nodes">${filterHtml}</div>
      ${stagesHtml || '<p class="skill-tree-empty">No topics match this filter.</p>'}
    </div>`;
  }

  return {
    FILTERS,
    buildGraph,
    render
  };
})();

if (typeof window !== 'undefined') {
  window.SkillTree = SkillTree;
}
