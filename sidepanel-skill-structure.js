const text = (value, length) => typeof value === 'string' ? value.trim().slice(0, length) : '';
const parameterTypes = ['text', 'number', 'boolean', 'select'];

export function normalizeSkillInputs(value) {
  const names = new Set();
  return (Array.isArray(value) ? value : []).slice(0, 30).flatMap(input => {
    const name = text(input?.name, 64);
    if (!/^[a-zA-Z][\w-]*$/.test(name) || names.has(name)) return [];
    names.add(name);
    const type = parameterTypes.includes(input.type) ? input.type : 'text';
    const kind = input.kind === 'secret' ? 'secret' : 'text';
    const options = (Array.isArray(input.options) ? input.options : []).slice(0, 60).map(option => text(option, 200)).filter(Boolean);
    return [{ name, label: text(input.label, 100) || name, description: text(input.description, 1000), type, kind,
      default: kind === 'secret' ? '' : text(input.default, 2000), required: input.required === true, ...(type === 'select' && { options }) }];
  });
}

export function normalizeSkillSteps(value) {
  return (Array.isArray(value) ? value : []).slice(0, 60).flatMap(step => {
    const instruction = text(step?.instruction || step?.description, 3000);
    const sourceStepIds = Array.isArray(step?.sourceStepIds) ? step.sourceStepIds.filter(id => typeof id === 'string').slice(0, 60) : [];
    return instruction ? [{ instruction, outcome: text(step.outcome, 600), ...(sourceStepIds.length && { sourceStepIds }) }] : [];
  });
}

export function normalizeSkillRecipe(value) {
  if (value == null) return undefined;
  const url = new URL(value.entryUrl || value.entry_url);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Recipe requires an HTTP(S) entry page');
  const script = text(value.script, 48000);
  if (!script) throw new Error('Recipe script is required');
  const params = normalizeSkillInputs(value.params);
  if (!Array.isArray(value.params) || params.length !== value.params.length) throw new Error('Invalid or duplicate recipe parameters');
  return { entryUrl: url.href, script, params };
}

export function expandSkillArguments(body, args = '') {
  const tokens = [...args.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(match => match[1] ?? match[2] ?? match[3]);
  const expanded = body.replace(/\$ARGUMENTS\[(\d+)\]|\$(\d+)(?!\w)|\$ARGUMENTS/g, (match, indexed, positional) => {
    const value = indexed !== undefined ? tokens[Number(indexed)] : positional !== undefined ? tokens[Math.max(0, Number(positional) - 1)] : args;
    return (value || '').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  });
  return expanded === body && args ? `${body}\n\nARGUMENTS: ${args}` : expanded;
}

export function skillInstructions(skill) {
  if (skill.immutable) return skill.prompt + (skill.args ? `\n\nAdditional user goal: ${skill.args}` : '');
  const inputs = normalizeSkillInputs(skill.inputs?.length ? skill.inputs : skill.recipe?.params);
  const workflow = normalizeSkillSteps(skill.workflow);
  const values = skill.values || {};
  let prompt = expandSkillArguments(skill.prompt || '', skill.args || '');
  const parameterized = value => inputs.reduce((body, input) => body.split(`{{${input.name}}}`).join(
    typeof values[input.name] === 'string' ? values[input.name] : input.kind === 'secret' ? `{{${input.name}}}` : input.default || `{{${input.name}}}`), value);
  prompt = parameterized(prompt);
  const parts = [prompt];
  if (skill.url) parts.push(`<entry_page>Start at ${skill.url}. Open it if the working page is not already at the relevant location.</entry_page>`);
  if (workflow.length) parts.push(`<recorded_steps>\n${workflow.map((step, index) => `${index + 1}. ${parameterized(step.instruction)}${step.outcome ? `\nCompletion check: ${parameterized(step.outcome)}` : ''}`).join('\n')}\n</recorded_steps>`);
  if (inputs.length) parts.push(`Parameters (ask the user for missing values; never guess secrets):\n${JSON.stringify(inputs.map(input => ({ ...input, default: input.kind === 'secret' ? '' : input.default })))}`);
  if (skill.notes) parts.push(`<notes>${skill.notes}</notes>`);
  if (skill.recipe) parts.push(`Executable recipe: use run_saved_skill with name ${JSON.stringify(skill.name)} and args keyed by ${skill.recipe.params.map(input => input.name).join(', ') || '(none)'}. Do not re-analyse or reproduce the page steps. If the recipe is stale, report it and offer to update this skill.`);
  if (skill.steps?.length || workflow.length) parts.push('The recording defines the goal boundary. Adapt to the current page, but do not invent an additional submit, create, delete, payment or send action that was not demonstrated. Follow the normal permission checks. Any user adjustment applies only to this run unless an edit is explicitly approved.');
  return parts.filter(Boolean).join('\n\n');
}

export const skillInputSchema = { type: 'array', items: { type: 'object', required: ['name'], properties: {
  name: { type: 'string' }, label: { type: 'string' }, description: { type: 'string' }, default: { type: 'string' }, kind: { type: 'string', enum: ['text', 'secret'] }, required: { type: 'boolean' },
  type: { type: 'string', enum: parameterTypes }, options: { type: 'array', items: { type: 'string' } }
} } };
export const skillWorkflowSchema = { type: 'array', items: { type: 'object', required: ['instruction'], properties: {
  instruction: { type: 'string' }, outcome: { type: 'string' }, sourceStepIds: { type: 'array', items: { type: 'string' } }
} } };
export const skillRecipeSchema = { type: 'object', required: ['entry_url', 'script', 'params'], properties: {
  entry_url: { type: 'string' }, script: { type: 'string' }, params: skillInputSchema
} };
