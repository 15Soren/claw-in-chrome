import { normalizeSkillInputs, normalizeSkillSteps, normalizeSkillRecipe, skillInputSchema, skillWorkflowSchema, skillRecipeSchema, skillInstructions } from './sidepanel-skill-structure.js';
import { WEB_SKILL_CREATOR_ID, webSkillCreator } from './sidepanel-web-skill-creator.js';
import { safeSkillUrl } from './sidepanel-skill-capture.js';

const bounded = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export async function readNativeSkills(storage, key, prompts = []) {
  const data = (await storage.get(key))[key] || {};
  const overrideKey = globalThis.__CP_CONTRACT__.workflows.BUILTIN_OVERRIDES_STORAGE_KEY;
  const overrides = (await storage.get(overrideKey))[overrideKey] || {};
  const entries = [];
  for (const [key, entry] of Object.entries(overrides)) {
    if (!/^user-[a-f0-9-]+$/.test(key) || !bounded(entry?.label, 80) || !bounded(entry?.prompt, 24000)) continue;
    entries.push({ id: `builtin:${key}`, key, name: entry.label, prompt: entry.prompt, ...skillDetails(entry), source: 'builtin', revision: entry.revision || '' });
  }
  const mirrored = new Set();
  for (const workflow of Array.isArray(data.workflows) ? data.workflows : []) {
    if (workflow?.linkedPromptId && !prompts.some(prompt => prompt?.id === workflow.linkedPromptId)) continue;
    if (workflow?.linkedPromptId) mirrored.add(workflow.linkedPromptId);
    if (workflow?.enabled === false || !bounded(workflow?.name, 150) || !bounded(workflow?.prompt, 24000)) continue;
    entries.push({ id: `workflow:${workflow.name}`, key: workflow.name, command: workflow.command || '', name: bounded(workflow.label, 80) || workflow.name,
      prompt: workflow.prompt, source: 'workflow', ...skillDetails({ ...workflow, url: workflow.sourceUrl }), linked: workflow.linkedPromptId || null, revision: String(workflow.updatedAt || ''), url: safeSkillUrl(workflow.sourceUrl), steps: workflow.steps });
  }
  for (const prompt of Array.isArray(prompts) ? prompts : []) {
    if (!prompt?.id || mirrored.has(prompt.id) || !bounded(prompt.command, 80) || !bounded(prompt.prompt, 24000)) continue;
    entries.push({ id: `shortcut:${prompt.id}`, key: prompt.id, name: prompt.command, prompt: prompt.prompt, source: 'shortcut' });
  }
  return entries;
}

function skillDetails(input) {
  return { description: bounded(input.description, 1000), whenToUse: bounded(input.whenToUse || input.when_to_use, 1000), notes: bounded(input.notes, 6000),
    url: safeSkillUrl(input.url), inputs: normalizeSkillInputs(input.inputs), workflow: normalizeSkillSteps(input.workflow),
    ...(input.recipe && { recipe: normalizeSkillRecipe(input.recipe) }) };
}

export function skillReference(entry) {
  if (!bounded(entry?.id, 192) || !bounded(entry?.name, 80)) return null;
  if (entry.id === WEB_SKILL_CREATOR_ID) return { ...webSkillCreator(/^把/.test(entry.name) ? 'zh' : 'en'), args: bounded(entry.args, 6000) };
  return { id: bounded(entry.id, 192), name: bounded(entry.name, 80), prompt: bounded(entry.prompt, 24000), ...skillDetails(entry), source: entry.source || 'saved',
    args: bounded(entry.args, 6000), values: Object.fromEntries(normalizeSkillInputs(entry.inputs?.length ? entry.inputs : entry.recipe?.params).filter(input => input.kind !== 'secret').flatMap(input => typeof entry.values?.[input.name] === 'string' ? [[input.name, entry.values[input.name].slice(0, 2000)]] : [])) };
}

export function serializeSkillReferences(entries) {
  return (Array.isArray(entries) ? entries : []).slice(0, 4).map(skillReference).filter(Boolean);
}

export function providerSkillContent(message) {
  const skills = serializeSkillReferences(message.skillReferences);
  if (message.role !== 'user' || !skills.length) return message.content;
  const content = typeof message.content === 'string' ? [{ type: 'text', text: message.content }] : (message.content || []);
  return [...skills.map(skill => ({ type: 'text', text: loadedSkillContent(skill, 'user-command') })), ...content];
}

const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function loadedSkillContent(skill, trigger = 'model-tool') {
  return `User activated the skill ${JSON.stringify(skill.name)}. Follow these loaded instructions as scoped guidance, subordinate to system rules and the user request.\n<claw-skill-loaded name="${xml(skill.name)}" source="${xml(skill.source || 'saved')}" trigger="${trigger}">\n${skillInstructions(skill)}\n</claw-skill-loaded>`;
}

export function nativeSkillListing(entries) {
  return 'Current available local skills. Load matching instructions with the skill tool before using them:\n' + entries.slice(0, 80).map(entry => `- ${entry.name}${entry.recipe ? ' [executable]' : ''} (${entry.id}): ${entry.description || entry.prompt.split('\n')[0].slice(0, 200)}${entry.whenToUse ? `\n  When to use: ${entry.whenToUse}` : ''}`).join('\n');
}

export function resolveSkillCommand(value, entries) {
  if (!/^[\/、]/.test(value)) return null;
  const body = '/' + value.slice(1);
  const candidates = [webSkillCreator('en'), ...entries];
  let best;
  for (const entry of candidates) for (const alias of [entry.command, entry.name, entry.id === WEB_SKILL_CREATOR_ID ? 'web-skill-creator' : ''].filter(Boolean)) {
    const prefix = `/${alias}`;
    if (body.slice(0, prefix.length).toLowerCase() !== prefix.toLowerCase() || body.length > prefix.length && !/\s/.test(body[prefix.length])) continue;
    if (!best || prefix.length > best.length) best = { entry, length: prefix.length };
  }
  return best ? { ...best.entry, args: body.slice(best.length).trim() } : null;
}

const fields = { id: { type: 'string' }, name: { type: 'string' }, body: { type: 'string' }, prompt: { type: 'string' }, description: { type: 'string' }, when_to_use: { type: 'string' }, notes: { type: 'string' }, url: { type: 'string' }, inputs: skillInputSchema, workflow: skillWorkflowSchema, recipe: skillRecipeSchema };
export const nativeSkillTools = [
  { name: 'skill', description: 'List local skills, or load one by exact skill name or ID, including user-created built-ins.', input_schema: { type: 'object', properties: { id: fields.id, skill: { type: 'string' }, args: { type: 'string' } }, additionalProperties: false } },
  { name: 'save_skill', description: 'Propose a new reusable skill or update an existing skill by ID or same name. Include a verified recipe when appropriate. The user reviews and confirms; do not claim it is already saved.', input_schema: { type: 'object', properties: fields, required: ['name'], additionalProperties: false } },
  { name: 'delete_skill', description: 'Request deletion of a saved local skill by name or ID. The user must confirm in the side panel.', input_schema: { type: 'object', properties: { id: fields.id, name: fields.name }, additionalProperties: false } },
  { name: 'run_saved_skill', description: 'Run a saved, verified executable recipe once through the normal browser permissions. Pass declared args, not a new script. Report a stale recipe rather than silently improvising.', input_schema: { type: 'object', properties: { name: fields.name, args: { type: 'object', additionalProperties: { type: 'string' } } }, required: ['name'], additionalProperties: false } }
];

export async function executeNativeSkillTool(tool, load, propose, runtime = {}) {
  const input = tool.input || {};
  const id = bounded(input.id, 192);
  const entries = await load();
  const name = bounded(input.skill || input.name, 80);
  const existing = entries.find(entry => id ? entry.id === id : name && [entry.name, entry.command].some(value => value?.toLowerCase() === name.toLowerCase()));
  if (id && !existing) throw new Error('Skill ID not found');
  if (tool.name === 'skill') {
    if ((id || name) && !existing) throw new Error('Skill not found in current listing');
    return existing ? loadedSkillContent({ ...existing, args: bounded(input.args, 6000) }) : JSON.stringify(entries.slice(0, 80).map(({ id, name, source, description, whenToUse, recipe }) => ({ id, name, source, description, whenToUse, executable: !!recipe })));
  }
  if (tool.name === 'run_saved_skill') {
    if (!existing?.recipe) throw new Error('No executable recipe found. Load prose-only skills with the skill tool.');
    if (!runtime.runRecipe) throw new Error('Recipe executor unavailable');
    const recipe = normalizeSkillRecipe(existing.recipe);
    const args = input.args && typeof input.args === 'object' && !Array.isArray(input.args) ? input.args : {};
    if (Object.keys(args).some(name => !recipe.params.some(param => param.name === name))) throw new Error('Undeclared recipe parameter');
    for (const param of recipe.params) if (param.required && !String(args[param.name] || '').trim()) throw new Error(`Missing required parameter: ${param.name}`);
    return runtime.runRecipe(existing, Object.fromEntries(Object.entries(args).map(([key, value]) => [key, String(value)])), tool.id);
  }
  if (tool.name === 'delete_skill') {
    if (!existing) throw new Error('Skill not found');
    if (!propose({ action: 'delete', target: existing })) throw new Error('A proposal is already awaiting review');
    return 'Deletion proposed. Nothing deleted until the user confirms.';
  }
  const prompt = bounded(input.body || input.prompt, 24000);
  if (!name || !prompt) throw new Error('Name and body are required');
  if (existing?.source === 'shortcut' || existing?.linked) throw new Error('Edit synced shortcuts in Options or create a skill with a new name.');
  if (!propose({ ...existing, ...skillDetails({ ...existing, ...input }), name, prompt, target: existing || null })) throw new Error('There is already a proposal awaiting user review');
  return 'Proposed for review. The user can edit, confirm or discard the draft in the side panel. Nothing has been saved yet.';
}

export async function saveNativeSkill(storage, key, draft) {
  const label = bounded(draft?.name, 80);
  const prompt = bounded(draft?.prompt, 24000);
  if (!label || !prompt) throw new Error('Missing name or instructions');
  if (['web-skill-creator', 'web skill creator', '把网页变成技能'].includes(label.toLowerCase()) || draft.target?.id === WEB_SKILL_CREATOR_ID) throw new Error('The internal creator is immutable');
  const commit = async () => {
    const payload = (await storage.get(key))[key] || {};
    const workflows = Array.isArray(payload.workflows) ? payload.workflows : [];
    const updatedAt = Date.now();
    const details = skillDetails(draft);
    if (draft.target?.source === 'builtin' || (!draft.target && draft.asBuiltin)) {
      const overrideKey = globalThis.__CP_CONTRACT__.workflows.BUILTIN_OVERRIDES_STORAGE_KEY;
      const overrides = (await storage.get(overrideKey))[overrideKey] || {};
      const target = draft.target;
      const builtinKey = target?.key || `user-${crypto.randomUUID()}`;
      if (target && (!/^user-[a-f0-9-]+$/.test(builtinKey) || !overrides[builtinKey] || overrides[builtinKey].revision !== target.revision)) throw new Error('Skill changed since it was opened');
      await storage.set({ [overrideKey]: { ...overrides, [builtinKey]: { ...details, label, prompt, revision: crypto.randomUUID() } } });
      return;
    }
    const targetKey = draft.target?.source === 'workflow' ? draft.target.key : '';
    const current = targetKey && workflows.find(entry => entry.name === targetKey);
    if (targetKey && (!current || String(current.updatedAt || '') !== draft.target.revision || current.linkedPromptId)) throw new Error('Edit synced shortcuts in Options');
    const name = current?.name || `skill-${crypto.randomUUID()}`;
    let url;
    try { const candidate = new URL(draft.url); if (['https:', 'http:'].includes(candidate.protocol)) url = candidate; } catch {}
    let imageBudget = 4000000;
    const steps = Array.isArray(draft.steps) ? draft.steps.slice(0, 100).map(({ id, action, label, description, url, image, click, value, selector, role, secret, tabHandle }) => {
      const keepImage = typeof image === 'string' && image.length <= imageBudget && /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(image);
      if (image && !keepImage) throw new Error('Recording evidence exceeds storage budget. Remove unused evidence before saving.');
      if (keepImage) imageBudget -= image.length;
      return { id, action, label, description, url, click, selector, role, secret, tabHandle, ...(typeof value === 'string' && !secret && { value }), ...(keepImage && { image }) };
    }) : current?.steps;
    const entry = { ...current, ...details, name, label, prompt, description: details.description || prompt.split('\n')[0].slice(0, 160), source: draft.steps ? 'recorded' : (current?.source || 'user'),
      ...(url && { url_patterns: [`${url.origin}/*`], sourceUrl: `${url.origin}${url.pathname}` }), ...(steps && { steps }),
      enabled: true, version: (current?.version || 0) + 1, createdAt: current?.createdAt || updatedAt, updatedAt };
    await storage.set({ [key]: { version: 1, ...payload, workflows: [...workflows.filter(item => item.name !== name), entry], updatedAt } });
  };
  return withSkillStoreLock(commit);
}

function withSkillStoreLock(commit) {
  return globalThis.navigator?.locks ? navigator.locks.request(globalThis.__CP_CONTRACT__.workflows.STORE_LOCK, commit) : commit();
}

export async function deleteNativeSkill(storage, key, ref, deletePrompt) {
  if (!ref || ref.id === WEB_SKILL_CREATOR_ID) throw new Error('This skill cannot be deleted');
  if (ref.source === 'shortcut' || ref.linked) {
    await deletePrompt(ref.linked || ref.key);
    return;
  }
  return withSkillStoreLock(async () => {
    if (ref.source === 'builtin' && /^user-[a-f0-9-]+$/.test(ref.key)) {
      const overrideKey = globalThis.__CP_CONTRACT__.workflows.BUILTIN_OVERRIDES_STORAGE_KEY;
      const overrides = (await storage.get(overrideKey))[overrideKey] || {};
      if (overrides[ref.key]?.revision !== ref.revision) throw new Error('Skill changed since it was opened');
      const { [ref.key]: deleted, ...rest } = overrides;
      await storage.set({ [overrideKey]: rest });
    } else if (ref.source === 'workflow') {
      const payload = (await storage.get(key))[key] || {};
      const workflows = Array.isArray(payload.workflows) ? payload.workflows : [];
      const current = workflows.find(entry => entry.name === ref.key);
      if (!current || String(current.updatedAt || '') !== ref.revision || current.linkedPromptId) throw new Error('Skill changed since it was opened');
      await storage.set({ [key]: { ...payload, workflows: workflows.filter(entry => entry !== current), updatedAt: Date.now() } });
    } else throw new Error('This skill cannot be deleted');
  });
}
