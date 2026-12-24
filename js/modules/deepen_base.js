/* Extends the curriculum without touching saved progress.
   DeepenContent.add appends practice to existing topics, so saved review schedules keep their indexes.
   DeepenContent.teach extends the written explanation of a topic.
   DeepenContent.addTopic and addModule register new lessons. */
(function () {
  'use strict';
  if (!window.MATH_MODULES) return;

  const LISTS = ['exercises', 'freeResponse', 'multiPart', 'strategySelect', 'fadedExamples', 'multiSelect',
    'quantComparison', 'flashCards', 'verificationHabits', 'counterexamples', 'prereqRecap', 'formalDefinitions', 'examples'];
  const applied = new Set();
  const taught = new Set();

  const findModule = id => {
    const mod = window.MATH_MODULES.find(m => m.id === id);
    if (!mod) throw new Error(`Unknown module ${id}`);
    return mod;
  };

  function add(moduleId, patches) {
    const mod = findModule(moduleId);
    Object.keys(patches).forEach(topicId => {
      const key = `${moduleId}::${topicId}`;
      const topic = mod.topics.find(t => t.id === topicId);
      if (!topic) throw new Error(`Unknown topic ${key}`);
      if (applied.has(key)) return;
      applied.add(key);
      const patch = patches[topicId];
      Object.keys(patch).forEach(field => {
        if (!LISTS.includes(field)) throw new Error(`Unknown field ${field} in ${key}`);
        topic[field] = (Array.isArray(topic[field]) ? topic[field] : []).concat(patch[field]);
      });
    });
  }

  /* Appends HTML sections to the concept text. A concept is a string or { html }. */
  function teach(moduleId, sections) {
    const mod = findModule(moduleId);
    Object.keys(sections).forEach(topicId => {
      const key = `${moduleId}::${topicId}`;
      const topic = mod.topics.find(t => t.id === topicId);
      if (!topic) throw new Error(`Unknown topic ${key}`);
      if (taught.has(key)) return;
      taught.add(key);
      if (topic.concept && typeof topic.concept === 'object') topic.concept.html = `${topic.concept.html || ''}${sections[topicId]}`;
      else topic.concept = `${topic.concept || ''}${sections[topicId]}`;
    });
  }

  /* Position: { after: topicId } or { first: true }; the default is the end of the module. */
  function addTopic(moduleId, topic, position) {
    const mod = findModule(moduleId);
    const key = `${moduleId}::${topic.id}`;
    if (mod.topics.some(t => t.id === topic.id)) return;
    applied.add(key);
    let index = mod.topics.length;
    if (position && position.first) index = 0;
    else if (position && position.after) {
      const at = mod.topics.findIndex(t => t.id === position.after);
      if (at < 0) throw new Error(`Unknown topic ${moduleId}::${position.after}`);
      index = at + 1;
    }
    mod.topics.splice(index, 0, topic);
  }

  function addModule(mod) {
    if (window.MATH_MODULES.some(m => m.id === mod.id)) return;
    window.MATH_MODULES.push(mod);
    mod.topics.forEach(topic => applied.add(`${mod.id}::${topic.id}`));
  }

  window.DeepenContent = { add, teach, addTopic, addModule, fields: LISTS.slice(), applied: () => [...applied], taught: () => [...taught] };
})();
