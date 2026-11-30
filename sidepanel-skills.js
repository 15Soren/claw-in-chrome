import { createSkillRecorder, safeSkillUrl } from './sidepanel-skill-capture.js';
import { conversationSkillSource, generateSkillDraft, recordingSkillDraft, describeRecordedStep } from './sidepanel-skill-drafts.js';
import { readNativeSkills, saveNativeSkill, deleteNativeSkill } from './sidepanel-native-skills.js';
import { webSkillCreator } from './sidepanel-web-skill-creator.js';
import { structuredFields } from './sidepanel-skill-fields.js';
import { createSkillSessionStore } from './sidepanel-skill-session.js';

const en = {
  pause: 'Pause', resume: 'Resume', paused: 'Recording paused', count: 'Recorded steps', notes: 'Notes', recipe: 'Verified executable recipe', secret: 'Secret (not stored)', parameterHint: 'Replaceable parameters and their recorded values', use: 'Use skill', values: 'Run parameters',
  title: 'Choose a skill or command', search: 'Search skills and commands', actions: 'Quick actions', saved: 'Saved skills and shortcuts',
  page: 'Turn this page into a skill', record: 'Record actions as a skill', conversation: 'Save conversation as a skill', compact: 'Compact conversation context',
  delete: 'Delete', confirmDelete: 'Delete this skill?', deleteFailed: 'Could not delete the skill. Reopen it and try again.', description: 'Description', entryUrl: 'Entry URL', parameters: 'Parameters', workflow: 'Workflow', evidence: 'Recorded evidence', information: 'Skill details', parameterName: 'Parameter key', parameterLabel: 'Label', type: 'Type', options: 'Options (one per line)', required: 'Required', addParameter: 'Add parameter', addStep: 'Add workflow step', outcome: 'Expected result', showEvidence: 'View full screenshot', retry: 'Retry AI organization',
  duplicateParameter: 'Parameter keys must be unique.', asBuiltin: 'Register as a built-in skill', live: 'Recording actions', discard: 'Discard', step: 'Step', processing: 'Organizing the recorded workflow…', manual: 'The model could not organize this recording. You can still edit and save the recorded steps.', edit: 'Edit',
  stop: 'Stop and generate', draft: 'Save as skill', name: 'Name', instructions: 'Instructions', save: 'Save skill', cancel: 'Cancel',
  empty: 'No saved skills yet', noMatches: 'No matching skills or commands', working: 'Preparing skill draft…',
  saveFailed: 'Could not save the skill. Check the name and try again.', generateFailed: 'Could not prepare the draft. Check the page and your model connection, then retry.',
  recordFailed: 'Could not start recording on this tab. Open a regular web page and try again.', noSteps: 'No actions recorded. Interact with the page before stopping.',
  pageHint: 'Attach the built-in creator and describe your goal in chat.', chatHint: 'Send recent conversation text to your configured model.', recordHint: 'Record actions, ordinary input values and local screenshots for step analysis and organization by your configured model. Passwords and identifiable secret fields are masked; other sensitive page content may remain visible. Only record pages you agree to send to the model.',
  recordingName: 'Recorded browser skill', recordingIntro: 'Repeat these demonstrated actions. Ask for missing inputs and verify that each step succeeds.',
  open: 'Open', click: 'Click', select: 'Select an option in', edit: 'Edit', userInput: ' using a value supplied by the user.'
};
const zh = {
  pause: '暂停', resume: '继续', paused: '录制已暂停', count: '已记录步骤', notes: '备注', recipe: '已验证的可执行脚本', secret: '保密值（不保存）', parameterHint: '流程中可替换的参数 · 录制时的取值', use: '引用技能', values: '本次执行参数',
  title: '选择技能或命令', search: '搜索技能和命令', actions: '快捷操作', saved: '已保存的技能与快捷方式',
  page: '把网页变成技能', record: '把操作录成技能', conversation: '把会话存成技能', compact: '压缩会话上下文',
  delete: '删除', confirmDelete: '删除此技能？', deleteFailed: '删除失败，请重新打开技能后再试。', description: '说明', entryUrl: '起始网址', parameters: '参数', workflow: '工作流程', evidence: '录制证据', information: '技能信息', parameterName: '参数键', parameterLabel: '显示名称', type: '类型', options: '选项（每行一个）', required: '必填', addParameter: '添加参数', addStep: '添加工作流步骤', outcome: '预期结果', showEvidence: '查看完整截图', retry: '重新用 AI 整理',
  duplicateParameter: '参数键不能重复。', asBuiltin: '登记为内置技能', live: '正在录制', discard: '丢弃', step: '步骤', processing: '正在用模型整理录制…', manual: '模型未能整理录制。你仍可编辑和保存已录制的步骤。', edit: '编辑',
  stop: '停止并生成', draft: '保存为技能', name: '名称', instructions: '操作指令', save: '保存技能', cancel: '取消',
  empty: '还没有保存的技能', noMatches: '没有匹配的技能或命令', working: '正在准备技能草稿…',
  saveFailed: '保存失败。请检查名称后重试。', generateFailed: '无法生成草稿。请检查网页和模型连接后重试。',
  recordFailed: '无法在此标签页录制。请打开普通网页再试。', noSteps: '没有录到操作。请在网页上操作后再停止。',
  pageHint: '引用内置网页技能创建器，然后在对话中说明目标。', chatHint: '将近期会话文本发送给当前模型。', recordHint: '录制操作、普通输入值和局部截图，由当前模型逐步理解并整理。密码及可识别的密钥字段会遮盖，但页面其他敏感内容仍可能入图；请只录制你同意发送给模型的页面。',
  recordingName: '录制的浏览器技能', recordingIntro: '按顺序重复以下操作。缺少输入时请询问用户，并检查每个步骤是否成功。',
  open: '打开', click: '点击', select: '选择选项：', edit: '编辑', userInput: '（使用用户提供的值）。'
};
const icons = {
  trigger: 'M4 6h16M4 12h16M4 18h10M17 16v6m-3-3h6', stop: 'M6 6h12v12H6z',
  page: 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
  record: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  conversation: 'M4 4h16v12H9l-5 4zM8 8h8m-8 4h5', compact: 'm4 7 3 3 3-3m-3 3V3m7 14 3-3 3 3m-3-3v7M3 12h18',
  saved: 'M6 4h12v16l-6-4-6 4z'
};

export function createSkillsMenu(react, jsx) {
  const { useEffect, useId, useRef, useState } = react;
  const { jsx: h, jsxs: hs } = jsx;
  const icon = name => h('svg', { viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, children: h('path', { d: icons[name] }) });
  return function SkillsMenu({ locale, tabId, sessionId, currentUrl, history, messages, busy, getPrompts, deletePrompt, useSkill, remove, proposal, clearProposal, compact, generate, capture, recordingTabs }) {
    const strings = /^zh/i.test(locale) ? zh : en;
    const id = useId();
    const trigger = useRef(null);
    const popover = useRef(null);
    const search = useRef(null);
    const name = useRef(null);
    const recorder = useRef(null);
    const scope = useRef(null);
    const pending = useRef(false);
    const [open, setOpen] = useState(false);
    const [ready, setReady] = useState(false);
    const [entries, setEntries] = useState([]);
    const [query, setQuery] = useState('');
    const [draft, setDraft] = useState(null);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [recording, setRecording] = useState(false);
    const [saving, setSaving] = useState(false);
    const [steps, setSteps] = useState([]);
    const [deleting, setDeleting] = useState(null);
    const [failedOrganize, setFailedOrganize] = useState(false);
    const [phase, setPhase] = useState('');
    const [paused, setPaused] = useState(false);
    const [preview, setPreview] = useState(null);
    const [invoking, setInvoking] = useState(null);
    const [values, setValues] = useState({});
    const pageUrl = safeSkillUrl(currentUrl);
    const source = react.useMemo(() => conversationSkillSource(history, messages), [history, messages]);
    const contract = globalThis.__CP_CONTRACT__;
    const sessionStore = react.useMemo(() => createSkillSessionStore(chrome.storage.session, `${contract.workflows.REVIEW_STORAGE_PREFIX}${sessionId || tabId}`), [sessionId, tabId]);
    const hydratedStore = useRef(null);
    const [restored, setRestored] = useState(null);
    function position() {
      if (!trigger.current || !popover.current) return;
      const rect = trigger.current.getBoundingClientRect();
      const width = Math.min(320, window.innerWidth - 16);
      popover.current.style.setProperty('--claw-skill-width', `${width}px`);
      popover.current.style.setProperty('--claw-skill-left', `${Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))}px`);
      popover.current.style.setProperty('--claw-skill-bottom', `${Math.max(8, window.innerHeight - rect.top + 8)}px`);
    }

    function show() {
      position();
      if (!popover.current?.matches(':popover-open')) popover.current?.showPopover();
    }

    function close(restoreFocus = true) {
      popover.current?.hidePopover();
      if (restoreFocus) trigger.current?.focus();
    }

    useEffect(() => {
      const token = Symbol();
      scope.current = token;
      setReady(false);
      setRecording(false);
      setDeleting(null);
      setFailedOrganize(false);
      setSteps([]);
      setPhase('');
      setInvoking(null);
      setPreview(null);
      setPaused(false);
      previousPhase.current = '';
      setDraft(null);
      setStatus('');
      setError('');
      setSaving(false);
      pending.current = false;
      if (popover.current?.matches(':popover-open')) popover.current.hidePopover();
      hydratedStore.current = null;
      setRestored(null);
      sessionStore.read().then(saved => {
        if (scope.current !== token) return;
        if (saved?.steps?.length || saved?.draft) {
          setSteps(saved.steps || []);
          setDraft(saved.draft ? { ...saved.draft, ...(saved.steps.length && { steps: saved.steps }) } : { ...(recordingSkillDraft(saved.steps, strings) || { name: strings.recordingName, prompt: saved.steps.map(step => step.url || step.label).join('\n'), inputs: [], workflow: [] }), steps: saved.steps });
          setError(saved.failedOrganize ? strings.manual : '');
          setRestored(saved.phase === 'recording' ? saved.steps : null);
          setFailedOrganize(saved.phase === 'processing' || saved.phase === 'recording');
          setPhase('review');
          show();
        }
        hydratedStore.current = sessionStore;
        setReady(true);
      }).catch(error => { if (scope.current === token) { hydratedStore.current = sessionStore; setReady(true); setError(String(error.message || error)); } });
      return () => {
        scope.current = null;
        const active = recorder.current;
        recorder.current = null;
        active?.stop().catch(() => {});
      };
    }, [tabId, sessionId, sessionStore]);

    useEffect(() => {
      if (hydratedStore.current !== sessionStore) return;
      const value = ['recording', 'processing', 'review'].includes(phase) && !deleting ? { phase, steps, draft, failedOrganize } : null;
      const timer = setTimeout(() => sessionStore.write(value).catch(error => setError(String(error.message || error))), 100);
      return () => clearTimeout(timer);
    }, [sessionStore, phase, steps, draft, failedOrganize, deleting]);

    useEffect(() => {
      if (!open) return;
      window.addEventListener('resize', position);
      const observer = new ResizeObserver(position);
      observer.observe(trigger.current.closest('[data-chat-input-container]') || document.body);
      return () => {
        window.removeEventListener('resize', position);
        observer.disconnect();
      };
    }, [open]);

    useEffect(() => {
      if (!open || status || phase && !draft) return;
      (draft ? name : search).current?.focus();
    }, [open, Boolean(draft), status, phase]);

    const load = async () => readNativeSkills(chrome.storage.local, contract.workflows.STORAGE_KEY, await getPrompts());
    async function readEntries() {
      const token = scope.current;
      const next = await load();
      if (scope.current === token) setEntries(next);
    }

    useEffect(() => {
      if (!ready || !proposal || busy || pending.current || recording || phase || draft || deleting) return;
      setQuery('');
      setError('');
      if (proposal.action === 'delete') setDeleting(proposal.target);
      else setDraft(proposal);
      setPhase('review');
      show();
    }, [proposal, ready, busy, recording, phase, Boolean(draft), deleting]);

    useEffect(() => {
      const handler = event => {
        if (!ready || busy || recording || pending.current || phase) return;
        if (event.detail?.entry) choose(event.detail.entry);
        else { const action = { 'web-skill-creator': 'page', distill: 'conversation' }[event.detail?.action] || event.detail?.action; if (['page', 'record', 'conversation', 'compact'].includes(action)) run(action); }
      };
      window.addEventListener('claw-skill-command', handler);
      return () => window.removeEventListener('claw-skill-command', handler);
    }, [ready, busy, recording, phase, capture, recordingTabs, generate, locale, tabId, source]);

    function choose(entry) {
      if (entry.inputs?.length || entry.recipe?.params?.length) {
        setInvoking(entry);
        setValues(Object.fromEntries((entry.inputs?.length ? entry.inputs : entry.recipe.params).map(input => [input.name, input.kind === 'secret' ? '' : input.default || ''])));
        setPhase('invoke');
        show();
      } else { close(false); useSkill(entry); }
    }
    async function togglePause() {
      try { await recorder.current?.pause(!paused); setPaused(!paused); } catch (error) { setError(String(error.message || error)); }
    }

    const previousPhase = useRef('');
    useEffect(() => {
      if (phase || previousPhase.current && scope.current) show();
      previousPhase.current = phase;
    }, [phase]);

    async function openMenu() {
      if (phase && !recording) return show();
      if (recording && popover.current?.matches(':popover-open')) return stopRecording(recorder.current);
      if (popover.current?.matches(':popover-open')) return close();
      show();
      readEntries().catch(() => {});
    }

    async function stopRecording(active) {
      if (!active || recorder.current !== active || pending.current) return;
      const token = scope.current;
      pending.current = true;
      recorder.current = null;
      setRecording(false);
      setPhase('processing');
      try {
        const steps = await active.stop();
        if (scope.current !== token) return;
        const next = recordingSkillDraft(steps, strings);
        setRecording(false);
        if (!next) {
          setPhase('');
          setError(strings.noSteps);
          show();
          return;
        }
        setSteps(steps);
        await organize(steps, next, token);
      } finally {
        if (scope.current === token) {
          pending.current = false;
          setRecording(false);
        }
      }
    }

    async function organize(recorded, base, token) {
      setPhase('processing');
      setFailedOrganize(false);
      setError('');
      show();
      try {
        const organized = await generateSkillDraft(generate, 'recording', recorded, locale || 'en-US');
        if (scope.current === token) setDraft({ ...base, ...organized, steps: recorded });
      } catch (failure) {
        if (scope.current === token) {
          setDraft({ ...base, steps: recorded });
          setFailedOrganize(true);
          setError(`${strings.manual} ${failure.message || ''}`);
        }
      } finally {
        if (scope.current === token) setPhase('review');
      }
    }

    async function confirmDelete() {
      if (!deleting || pending.current) return;
      const token = scope.current;
      pending.current = true;
      setSaving(true);
      try {
        await deleteNativeSkill(chrome.storage.local, contract.workflows.STORAGE_KEY, deleting, deletePrompt);
        window.dispatchEvent(new Event('prompts-changed'));
        if (scope.current === token) {
          remove(deleting.id);
          setDeleting(null);
          await readEntries();
          if (proposal?.action === 'delete') { clearProposal(); setPhase(''); }
        }
      } catch {
        if (scope.current === token) setError(strings.deleteFailed);
      } finally {
        if (scope.current === token) {
          pending.current = false;
          setSaving(false);
        }
      }
    }

    async function run(action) {
      if (pending.current || busy || recording) return;
      setError('');
      if (action === 'compact') {
        close();
        await compact();
        return;
      }
      const token = scope.current;
      pending.current = true;
      if (action === 'page') {
        close(false);
        useSkill(webSkillCreator(locale));
        pending.current = false;
        return;
      }
      if (action === 'record') {
        setSteps([]);
        const active = createSkillRecorder(chrome, contract.workflows.RECORD_STEP_MESSAGE_TYPE, () => stopRecording(active), next => { if (scope.current === token) setSteps(next); }, { capture, tabs: recordingTabs, initialSteps: restored || [], describe: (step, signal) => describeRecordedStep(generate, step, locale, signal) });
        recorder.current = active;
        try {
          await active.start(tabId);
          if (scope.current !== token) return await active.stop();
          setRecording(true);
          setDraft(null);
          setRestored(null);
          setPaused(false);
          setPhase('recording');
          show();
        } catch (failure) {
          if (scope.current === token) {
            recorder.current = null;
            setError(`${strings.recordFailed} ${failure.message || ''}`);
            show();
          }
        } finally {
          if (scope.current === token) pending.current = false;
        }
        return;
      }
      setStatus(strings.working);
      try {
        const next = await generateSkillDraft(generate, action, source, locale || 'en-US');
        if (scope.current === token) { setDraft(next); setPhase('review'); }
      } catch {
        if (scope.current === token) setError(strings.generateFailed);
      } finally {
        if (scope.current === token) {
          pending.current = false;
          setStatus('');
        }
      }
    }

    async function save(event) {
      event.preventDefault();
      if (pending.current || !draft.name.trim() || !draft.prompt.trim()) return;
      const inputNames = (draft.inputs || []).map(input => input.name.trim());
      if (new Set(inputNames).size !== inputNames.length) { setError(strings.duplicateParameter); return; }
      const token = scope.current;
      pending.current = true;
      setSaving(true);
      setError('');
      try {
        await saveNativeSkill(chrome.storage.local, contract.workflows.STORAGE_KEY, draft);
        await sessionStore.write(null);
        window.dispatchEvent(new Event('prompts-changed'));
        if (scope.current === token) {
          setDraft(null);
          setPhase('');
          setSteps([]);
          if (proposal) clearProposal();
          setQuery('');
          readEntries().catch(() => {});
        }
      } catch (failure) {
        if (scope.current === token) setError(`${strings.saveFailed} ${failure.message || ''}`);
      } finally {
        if (scope.current === token) {
          pending.current = false;
          setSaving(false);
        }
      }
    }

    function discard() {
      sessionStore.write(null).catch(() => {});
      setRestored(null);
      setDraft(null);
      setInvoking(null);
      setPreview(null);
      setPhase('');
      setFailedOrganize(false);
      setSteps([]);
      setError('');
      if (proposal) clearProposal();
    }
    async function cancelRecording() {
      const active = recorder.current;
      recorder.current = null;
      setRecording(false);
      discard();
      await active?.stop();
    }
    const term = query.trim().toLocaleLowerCase();
    const matches = text => !term || text.toLocaleLowerCase().includes(term);
    const actions = [
      ['page', !tabId || !pageUrl, strings.pageHint], ['record', !tabId || !pageUrl, strings.recordHint],
      ['conversation', !source.length, strings.chatHint], ['compact', !messages.length]
    ].filter(([action]) => matches(strings[action]) || matches(`/${action}`));
    const skills = entries.filter(entry => matches(entry.name) || matches(entry.description || '') || matches(entry.command || ''));
    const item = (name, label, click, disabled, title, key) => hs('button', {
      className: 'claw-skill-item', type: 'button', disabled, onClick: click, title,
      children: [h('span', { className: 'claw-skill-icon', children: icon(name) }), h('span', { children: label })]
    }, key);
    function keys(event) {
      if (event.key === 'Escape' && !phase) {
        event.preventDefault();
        event.stopPropagation();
        close();
        return;
      }
      if (!['ArrowDown', 'ArrowUp'].includes(event.key) || draft || phase) return;
      const items = [...popover.current.querySelectorAll('.claw-skill-item:not(:disabled)')];
      const index = items.indexOf(document.activeElement);
      const next = index === -1 ? (event.key === 'ArrowDown' ? items[0] : items.at(-1)) : items[index + (event.key === 'ArrowDown' ? 1 : -1)];
      event.preventDefault();
      (next || search.current)?.focus();
    }

    return hs('div', {
      className: 'claw-skill-menu', onClick: event => event.stopPropagation(), children: [
        h('button', { ref: trigger, type: 'button', className: 'claw-skill-trigger', onClick: openMenu, disabled: !ready || busy && !recording,
          'aria-label': recording ? strings.stop : strings.title, title: recording ? strings.stop : strings.title,
          'aria-expanded': open, 'aria-controls': id, 'aria-haspopup': 'dialog', 'data-recording': recording, children: icon(recording ? 'stop' : 'trigger') }),
        preview && hs('dialog', { ref: element => { if (element && !element.open) element.showModal(); }, onCancel: () => setPreview(null), className: 'claw-skill-shot-preview', onClick: () => setPreview(null), children: [h('button', { type: 'button', onClick: () => setPreview(null), 'aria-label': strings.cancel, children: '×' }), h('img', { src: preview, alt: strings.evidence })] }),
        hs('div', {
          ref: popover, id, className: 'claw-skill-popover' + (phase ? ' claw-skill-workbench claw-skill-workspace' : ''), 'data-phase': phase || undefined, role: 'dialog', 'aria-labelledby': `${id}-title`, popover: phase ? 'manual' : 'auto', onKeyDown: keys,
          onToggle: event => {
            const visible = event.currentTarget.matches(':popover-open');
            setOpen(visible);
            if (!visible) setQuery('');
          },
          children: [
            hs('header', { className: phase ? 'claw-skill-workbench-header' : undefined, children: [
              h('h2', { id: `${id}-title`, className: 'claw-skill-title', children: phase === 'recording' ? strings.record : phase === 'processing' ? strings.processing : phase === 'invoke' ? strings.values : draft ? strings.draft : strings.title }),
              phase === 'recording' && h('span', { className: 'claw-skill-recording-indicator', 'aria-hidden': true })
            ] }),
            hs('div', { className: phase ? 'claw-skill-workspace-body' : undefined, children: [
            phase === 'recording' && hs('div', { className: 'claw-skill-recording-live', 'data-paused': paused, role: 'status', children: [h('strong', { children: paused ? strings.paused : strings.live }), h('span', { children: `${strings.count} ${steps.length}` })] }),
            phase === 'recording' && h('ol', { className: 'claw-skill-timeline', 'aria-live': 'polite', children: steps.map((step, index) => hs('li', { className: 'claw-skill-step', children: [
              step.image ? h('button', { type: 'button', className: 'claw-skill-step-thumb', onClick: () => setPreview(step.image), 'aria-label': strings.showEvidence, children: h('img', { className: 'claw-skill-step-image', src: step.image, alt: step.description || step.label || step.url }) }) : h('span', { className: 'claw-skill-step-thumb', children: icon('page') }),
              h('div', { className: 'claw-skill-step-copy', children: `${index + 1}. ${step.description || ((strings[step.action] || step.action) + ' ' + (step.label || step.url))}${step.value && !step.description ? ': ' + step.value : ''}` })
            ] }, step.id)) }),
            phase === 'recording' && h('p', { className: 'claw-skill-status', children: strings.recordHint }),
            invoking && hs('form', { id: `${id}-invoke`, className: 'claw-skill-form', onSubmit: event => { event.preventDefault(); useSkill({ ...invoking, values }); setInvoking(null); setPhase(''); close(false); }, children: [h('h3', { children: invoking.name }), h('p', { children: invoking.description }), ...(invoking.inputs?.length ? invoking.inputs : invoking.recipe?.params || []).map(input => hs('label', { children: [input.label, h('input', { type: 'text', autoComplete: 'off', readOnly: input.kind === 'secret', placeholder: input.kind === 'secret' ? strings.secret : undefined, value: values[input.name] || '', required: input.required && input.kind !== 'secret', onChange: event => setValues(current => ({ ...current, [input.name]: event.target.value })) })] }, input.name))] }),
            status && h('p', { role: 'status', className: 'claw-skill-status', children: status }),
            error && h('p', { role: 'alert', className: 'claw-skill-status claw-skill-error', children: error }),
            !status && (deleting ? hs('div', { className: 'claw-skill-delete-confirm', children: [
              h('p', { children: `${strings.confirmDelete} ${deleting.name}` }),
              h('button', { type: 'button', disabled: saving, onClick: () => { setDeleting(null); setError(''); if (proposal?.action === 'delete') { clearProposal(); setPhase(''); } }, children: strings.cancel }),
              h('button', { type: 'button', disabled: saving, onClick: confirmDelete, children: strings.delete })
            ] }) : draft ? hs('form', {
              id: `${id}-form`, className: 'claw-skill-form' + (phase ? ' claw-skill-workflow-fields' : ''), onSubmit: save, children: [
                hs('label', { children: [strings.name, h('input', { ref: name, type: 'text', value: draft.name, maxLength: 80, required: true, onChange: event => setDraft({ ...draft, name: event.target.value }) })] }),
                ...structuredFields(draft, setDraft, strings, h, hs, setPreview),
                !draft.target && !draft.steps?.length && hs('button', { type: 'button', className: 'claw-skill-item', 'aria-pressed': !!draft.asBuiltin, onClick: () => setDraft({ ...draft, asBuiltin: !draft.asBuiltin }), children: [h('span', { 'aria-hidden': true, children: draft.asBuiltin ? '☑' : '☐' }), strings.asBuiltin] }),
                !phase && hs('footer', { className: 'claw-skill-footer', children: [
                  h('button', { type: 'button', disabled: saving, onClick: discard, children: strings.cancel }),
                  h('button', { type: 'submit', className: 'claw-skill-primary', disabled: saving, children: strings.save })
                ] })
              ]
            }) : !phase && hs(react.Fragment, { children: [
              h('input', { ref: search, className: 'claw-skill-search', type: 'search', placeholder: strings.search, 'aria-label': strings.search, value: query, onChange: event => setQuery(event.target.value) }),
              actions.length > 0 && hs('section', { className: 'claw-skill-section', children: [
                h('div', { className: 'claw-skill-section-label', children: strings.actions }),
                ...actions.map(([action, disabled, hint]) => item(action, strings[action], () => run(action), disabled || busy, hint, action))
              ] }),
              (!term || skills.length > 0) && hs('section', { className: 'claw-skill-section', children: [
                h('div', { className: 'claw-skill-section-label', children: strings.saved }),
                ...(skills.length ? skills.map(entry => hs('div', { className: 'claw-skill-entry', children: [item('saved', entry.name, () => choose(entry), busy, undefined, entry.id), (entry.source === 'builtin' || entry.source === 'workflow' && !entry.linked) && h('button', { type: 'button', className: 'claw-skill-step-remove', disabled: busy, 'aria-label': `${strings.edit} ${entry.name}`, onClick: () => { setError(''); setDraft({ ...entry, target: entry }); setSteps(entry.steps || []); setPhase('review'); }, children: strings.edit }), h('button', { type: 'button', disabled: busy, 'aria-label': `${strings.delete} ${entry.name}`, onClick: () => { setDeleting(entry); setError(''); }, children: strings.delete })] }, entry.id)) : [h('div', { className: 'claw-skill-empty', children: strings.empty }, 'empty')])
              ] }),
              !!term && !skills.length && !actions.length && h('div', { className: 'claw-skill-empty', children: strings.noMatches })
            ] }))
            ] }),
            phase && hs('footer', { className: 'claw-skill-workspace-footer claw-skill-workbench-actions', children: [
              phase === 'recording' && h('button', { type: 'button', onClick: togglePause, children: paused ? strings.resume : strings.pause }),
              phase === 'recording' && h('button', { type: 'button', onClick: cancelRecording, children: strings.discard }),
              phase === 'recording' && h('button', { type: 'button', className: 'claw-skill-primary', onClick: () => stopRecording(recorder.current), children: `${strings.stop} (${steps.length})` }),
              phase === 'invoke' && h('button', { type: 'button', onClick: discard, children: strings.cancel }),
              phase === 'invoke' && h('button', { type: 'submit', form: `${id}-invoke`, className: 'claw-skill-primary', children: strings.use }),
              phase === 'review' && h('button', { type: 'button', disabled: saving, onClick: discard, children: strings.cancel }),
              phase === 'review' && restored && h('button', { type: 'button', disabled: saving, onClick: () => run('record'), children: strings.resume }),
              phase === 'review' && failedOrganize && h('button', { type: 'button', disabled: saving, onClick: () => organize(steps, draft, scope.current), children: strings.retry }),
              phase === 'review' && draft && h('button', { type: 'submit', form: `${id}-form`, className: 'claw-skill-primary', disabled: saving, children: strings.save })
            ] })
          ]
        })
      ]
    });
  };
}
