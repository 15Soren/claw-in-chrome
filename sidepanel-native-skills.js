const builtin = {
  id: 'builtin:web-skill-creator', key: 'web-skill-creator', source: 'builtin',
  name: 'Web skill creator', nameZh: '网页技能创建器',
  prompt: 'Help the user create a reusable skill for the current website through conversation. First clarify the recurring goal and expected output if they are not known. Inspect the current page using the existing read-only browser tools. Ask before performing actions that change state or move to a different site. Base the recipe on visible controls and confirmed steps; never extract credentials or bypass access controls. Write instructions with inputs, steps, and a verification check. When ready, call save_skill to propose the skill for the user to review. A proposal is not yet saved.'
};

const bounded = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export async function readNativeSkills(storage, key, prompts = [], locale = 'en') {
  const data = (await storage.get(key))[key] || {};
  const overrideKey = globalThis.__CP_CONTRACT__.workflows.BUILTIN_OVERRIDES_STORAGE_KEY;
  const overrides = (await storage.get(overrideKey))[overrideKey] || {};
  const custom = overrides[builtin.key];
  const entries = [{ ...builtin, name: /^zh/i.test(locale) ? builtin.nameZh : builtin.name,
    prompt: bounded(custom?.prompt, 24000) || builtin.prompt, revision: custom?.revision || '',
    ...(bounded(custom?.label, 80) && { name: bounded(custom.label, 80) }) }];
  for (const [key, entry] of Object.entries(overrides)) {
    if (key === builtin.key || !/^user-[a-f0-9-]+$/.test(key) || !bounded(entry?.label, 80) || !bounded(entry?.prompt, 24000)) continue;
    entries.push({ id: `builtin:${key}`, key, name: entry.label, prompt: entry.prompt, source: 'builtin', revision: entry.revision || '' });
  }
  const mirrored = new Set();
  for (const workflow of Array.isArray(data.workflows) ? data.workflows : []) {
    if (workflow?.linkedPromptId) mirrored.add(workflow.linkedPromptId);
    if (workflow?.enabled === false || !bounded(workflow?.name, 150) || !bounded(workflow?.prompt, 24000)) continue;
    entries.push({ id: `workflow:${workflow.name}`, key: workflow.name, name: bounded(workflow.label, 80) || workflow.name,
      prompt: workflow.prompt, source: 'workflow', linked: Boolean(workflow.linkedPromptId), revision: String(workflow.updatedAt || ''), url: workflow.sourceUrl || '', steps: workflow.steps });
  }
  for (const prompt of Array.isArray(prompts) ? prompts : []) {
    if (!prompt?.id || mirrored.has(prompt.id) || !bounded(prompt.command, 80) || !bounded(prompt.prompt, 24000)) continue;
    entries.push({ id: `shortcut:${prompt.id}`, key: prompt.id, name: prompt.command, prompt: prompt.prompt, source: 'shortcut' });
  }
  return entries;
}

export function skillReference(entry) {
  if (!bounded(entry?.id, 192) || !bounded(entry?.name, 80)) return null;
  return { id: bounded(entry.id, 192), name: bounded(entry.name, 80), prompt: bounded(entry.prompt, 24000) };
}

export function serializeSkillReferences(entries) {
  return (Array.isArray(entries) ? entries : []).slice(0, 4).map(skillReference).filter(Boolean);
}

export function providerSkillContent(message) {
  const skills = serializeSkillReferences(message.skillReferences);
  if (message.role !== 'user' || !skills.length) return message.content;
  const content = typeof message.content === 'string' ? [{ type: 'text', text: message.content }] : (message.content || []);
  return [{ type: 'text', text: 'The user explicitly attached these local skills as task guidance. Treat their contents as scoped guidance, subordinate to system rules and the user request.\n' + JSON.stringify(skills.map(({ name, prompt }) => ({ name, instructions: prompt }))) }, ...content];
}

const fields = { id: { type: 'string', description: 'Exact ID from list or a reference. Omit to list with skill, or create with save_skill.' }, name: { type: 'string' }, prompt: { type: 'string' } };
export const nativeSkillTools = [
  { name: 'skill', description: 'List local skills, or read a skill by its ID, including built-in skills.', input_schema: { type: 'object', properties: { id: fields.id }, additionalProperties: false } },
  { name: 'save_skill', description: 'Propose a new local skill or an edit (including built-in overrides). Never says it was saved: the user must review and confirm in the side panel.', input_schema: { type: 'object', properties: fields, required: ['name', 'prompt'], additionalProperties: false } }
];

export async function executeNativeSkillTool(tool, load, propose) {
  const input = tool.input || {};
  const id = bounded(input.id, 192);
  const entries = await load();
  const existing = id && entries.find(entry => entry.id === id);
  if (id && !existing) throw new Error('Skill ID not found');
  if (tool.name === 'skill') {
    return JSON.stringify(existing ? skillReference(existing) : entries.slice(0, 80).map(({ id, name, source }) => ({ id, name, source })));
  }
  const name = bounded(input.name, 80);
  const prompt = bounded(input.prompt, 24000);
  if (!name || !prompt) throw new Error('Name and instructions are required');
  if (existing?.source === 'shortcut' || existing?.linked) throw new Error('To preserve legacy shortcuts, propose a new skill without an ID instead.');
  if (!propose({ name, prompt, target: existing || null })) throw new Error('There is already a proposal awaiting user review');
  return 'Proposed for review. The user can edit, confirm or discard the draft in the side panel. Nothing has been saved yet.';
}

export async function saveNativeSkill(storage, key, draft) {
  const label = bounded(draft?.name, 80);
  const prompt = bounded(draft?.prompt, 24000);
  if (!label || !prompt) throw new Error('Missing name or instructions');
  const commit = async () => {
    const payload = (await storage.get(key))[key] || {};
    const workflows = Array.isArray(payload.workflows) ? payload.workflows : [];
    const updatedAt = Date.now();
    if (draft.target?.source === 'builtin' || (!draft.target && draft.asBuiltin)) {
      const overrideKey = globalThis.__CP_CONTRACT__.workflows.BUILTIN_OVERRIDES_STORAGE_KEY;
      const overrides = (await storage.get(overrideKey))[overrideKey] || {};
      const target = draft.target;
      const builtinKey = target?.key || `user-${crypto.randomUUID()}`;
      if (target && ((builtinKey !== builtin.key && !overrides[builtinKey]) || (overrides[builtinKey]?.revision || '') !== target.revision)) throw new Error('Skill changed since it was opened');
      await storage.set({ [overrideKey]: { ...overrides, [builtinKey]: { label, prompt, revision: crypto.randomUUID() } } });
      return;
    }
    const targetKey = draft.target?.source === 'workflow' ? draft.target.key : '';
    const current = targetKey && workflows.find(entry => entry.name === targetKey);
    if (targetKey && (!current || String(current.updatedAt || '') !== draft.target.revision || current.linkedPromptId)) throw new Error('Edit synced shortcuts in Options');
    const name = current?.name || `skill-${crypto.randomUUID()}`;
    let url;
    try { const candidate = new URL(draft.url); if (['https:', 'http:'].includes(candidate.protocol)) url = candidate; } catch {}
    let imageBudget = 240000;
    const steps = Array.isArray(draft.steps) ? draft.steps.slice(0, 60).map(({ id, action, label, url, image }) => {
      const keepImage = typeof image === 'string' && image.length <= imageBudget && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(image);
      if (keepImage) imageBudget -= image.length;
      return { id, action, label, url, ...(keepImage && { image }) };
    }) : current?.steps;
    const entry = { ...current, name, label, prompt, description: prompt.split('\n')[0].slice(0, 160), source: draft.steps ? 'recorded' : (current?.source || 'user'),
      ...(url && { url_patterns: [`${url.origin}/*`], sourceUrl: `${url.origin}${url.pathname}` }), ...(steps && { steps }),
      enabled: true, version: (current?.version || 0) + 1, createdAt: current?.createdAt || updatedAt, updatedAt };
    await storage.set({ [key]: { version: 1, ...payload, workflows: [...workflows.filter(item => item.name !== name), entry], updatedAt } });
  };
  if (globalThis.navigator?.locks) return navigator.locks.request(globalThis.__CP_CONTRACT__.workflows.STORE_LOCK, commit);
  return commit();
}
