import { safeSkillUrl } from './sidepanel-skill-capture.js';
import { normalizeSkillInputs, normalizeSkillSteps, skillInputSchema, skillWorkflowSchema } from './sidepanel-skill-structure.js';
import { recordingStepPrompt, recordingDistillPrompt, conversationDistillPrompt } from './sidepanel-skill-prompts.js';

export function conversationSkillSource(history, messages) {
  const entries = [];
  let remaining = 60000;
  for (const message of [...(history || []), ...(messages || [])].reverse()) {
    if (!['assistant', 'user'].includes(message?.role) || message.isCompactionMessage) continue;
    const blocks = typeof message.content === 'string' ? [{ type: 'text', text: message.content }] : message.content || [];
    const text = blocks.flatMap(block => {
      if (block.type === 'text' && !block.text?.trim().startsWith('<system-reminder>')) return [block.text];
      if (block.type === 'tool_use') return [`Tool ${block.name}: ${JSON.stringify(block.input)}`];
      if (block.type === 'tool_result') return [`Tool result${block.is_error ? ' [failed]' : ''}: ${typeof block.content === 'string' ? block.content : JSON.stringify(block.content?.filter(part => part.type === 'text'))}`];
      return [];
    }).join('\n').slice(0, Math.min(6000, remaining));
    if (!text.trim()) continue;
    entries.unshift({ role: message.role, text });
    remaining -= text.length;
    if (remaining <= 0 || entries.length >= 80) break;
  }
  return entries;
}

const textOutput = response => (response?.content || []).filter(part => part.type === 'text').map(part => part.text).join('\n').trim();
const tag = (text, name) => text.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, 'i'))?.[1]?.trim() || '';
const imageBlock = value => ({ type: 'image', source: { type: 'base64', media_type: value.slice(5, value.indexOf(';')), data: value.split(',')[1] } });

export async function describeRecordedStep(generate, step, locale, signal) {
  if (!step.image || step.secret) return null;
  const response = await generate({ system: `${recordingStepPrompt}\nOutput language: ${locale}.`, messages: [{ role: 'user', content: [
    { type: 'text', text: JSON.stringify({ action: step.action, labelHint: step.label, role: step.role, value: step.value, page: step.url }) }, imageBlock(step.image)
  ] }], maxTokens: 500, signal: signal || AbortSignal.timeout(20000) });
  return tag(textOutput(response), 'description') || null;
}

export const emitSkillTool = { name: 'emit_skill', description: 'Emit the reusable skill distilled from the demonstrated intent, with original parameter samples, logical steps and notes.', input_schema: {
  type: 'object', required: ['name', 'description', 'prompt', 'inputs', 'steps'], properties: {
    name: { type: 'string' }, description: { type: 'string' }, prompt: { type: 'string' }, inputs: skillInputSchema,
    steps: skillWorkflowSchema, notes: { type: 'string' }
  }
} };

export function parseRecordingDraft(response, source) {
  if (response?.stop_reason === 'max_tokens') throw new Error('Skill summary was truncated');
  const tool = response?.content?.find(part => part.type === 'tool_use' && part.name === 'emit_skill');
  let data = tool?.input;
  if (typeof data === 'string') data = JSON.parse(data);
  if (!data) {
    const output = textOutput(response).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    try { data = JSON.parse(output); } catch { throw new Error('Model did not emit a structured skill'); }
  }
  if (!data || typeof data.prompt !== 'string' || !data.prompt.trim()) throw new Error('Skill intent is missing');
  const inputs = normalizeSkillInputs(data.inputs);
  for (const match of data.prompt.matchAll(/\{\{([\w-]+)\}\}/g)) if (!inputs.some(input => input.name === match[1])) throw new Error(`Missing parameter definition: ${match[1]}`);
  let workflow = normalizeSkillSteps(data.steps || data.workflow);
  if (!workflow.length) workflow = normalizeSkillSteps(source.map(step => ({ instruction: step.description || step.label || step.url })));
  const known = new Set(source.map(step => step.id));
  workflow = workflow.map((step, index) => ({ ...step, sourceStepIds: step.sourceStepIds?.filter(id => known.has(id)).length ? step.sourceStepIds.filter(id => known.has(id)) : source.slice(Math.floor(index * source.length / workflow.length), Math.floor((index + 1) * source.length / workflow.length)).map(step => step.id) }));
  const substitute = value => value.split(/(\{\{[\w-]+\}\})/g).map(part => /^\{\{/.test(part) ? part : inputs.filter(input => input.default).sort((a, b) => b.default.length - a.default.length).reduce((body, input) => body.split(input.default).join(`{{${input.name}}}`), part)).join('');
  return { name: String(data.name || 'Recorded skill').trim().slice(0, 80), description: String(data.description || '').slice(0, 1000), prompt: substitute(data.prompt).slice(0, 24000),
    inputs, workflow: workflow.map(step => ({ ...step, instruction: substitute(step.instruction) })), notes: String(data.notes || '').slice(0, 6000) };
}

function recordingContent(source, images) {
  const content = [{ type: 'text', text: JSON.stringify({ sourceType: 'recording', source: source.map(({ id, action, label, description, value, secret, selector, role, url, key, behavior, tabHandle }) => ({ id, action, label, description, value: secret ? undefined : value, secret, selector, role, url, key, behavior, tabHandle })) }) }];
  let budget = 4000000;
  if (images) for (const step of source) {
    const image = step.afterImage || step.image;
    if (!/^data:image\/(?:jpeg|png);base64,/.test(image || '') || image.length > budget) continue;
    budget -= image.length;
    content.push({ type: 'text', text: `Evidence for step ${step.id}: ${step.afterImage ? 'page state after the action' : 'local context at the action; blue circle marks target'}` }, imageBlock(image));
  }
  return content;
}

export async function generateSkillDraft(generate, kind, source, locale) {
  if (kind === 'recording') {
    let firstError;
    for (const images of [true, false]) {
      try {
        const response = await generate({ system: `${recordingDistillPrompt}\nOutput language: ${locale}.`, tools: [emitSkillTool],
          messages: [{ role: 'user', content: recordingContent(source, images) }], maxTokens: 6000, signal: AbortSignal.timeout(45000) });
        return parseRecordingDraft(response, source);
      } catch (error) {
        if (error?.name === 'AbortError') throw error;
        firstError ||= error;
      }
    }
    throw new Error(`Skill organization failed after visual and text attempts: ${firstError?.message || firstError}`);
  }
  const response = await generate({ system: `${conversationDistillPrompt}\nOutput language: ${locale}.`, messages: [{ role: 'user', content: JSON.stringify(source) }], maxTokens: 4000, signal: AbortSignal.timeout(45000) });
  const output = textOutput(response);
  if (!output || response?.stop_reason === 'max_tokens') throw new Error('Incomplete conversation skill');
  const prompt = tag(output, 'task');
  if (prompt) return { name: tag(output, 'name') || 'Conversation skill', description: tag(output, 'description'), prompt, notes: tag(output, 'notes'), inputs: [], workflow: [] };
  const split = output.indexOf('\n');
  if (split < 1) throw new Error('Empty conversation skill');
  return { name: output.slice(0, split).replace(/^#+\s*/, '').slice(0, 80), prompt: output.slice(split).trim() };
}

export function recordingSkillDraft(steps, strings) {
  if (!steps.some(step => step.action !== 'open')) return null;
  const inputs = normalizeSkillInputs(steps.filter(step => step.action === 'edit' && step.selector).map((step, index) => ({ name: `input_${index + 1}`, label: step.label, default: step.secret ? '' : step.value || '', kind: step.secret ? 'secret' : 'text' })));
  const workflow = steps.map(step => ({ instruction: step.description || `${strings[step.action] || step.action} ${step.url || step.label}${step.value ? `: ${step.value}` : ''}`, sourceStepIds: [step.id] }));
  return { name: strings.recordingName, inputs, workflow, prompt: workflow.map(step => step.instruction).join('\n'), notes: '', url: safeSkillUrl(steps[0]?.url) };
}
