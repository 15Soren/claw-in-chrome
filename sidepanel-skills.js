import { createSkillRecorder, safeSkillUrl } from './sidepanel-skill-capture.js';
import { conversationSkillSource, generateSkillDraft, recordingSkillDraft } from './sidepanel-skill-drafts.js';
import { readNativeSkills, saveNativeSkill } from './sidepanel-native-skills.js';

const en = {
  title: 'Choose a skill or command', search: 'Search skills and commands', actions: 'Quick actions', saved: 'Saved skills and shortcuts',
  page: 'Turn this page into a skill', record: 'Record actions as a skill', conversation: 'Save conversation as a skill', compact: 'Compact conversation context',
  asBuiltin: 'Register as a built-in skill', live: 'Recording this tab', discard: 'Discard', step: 'Step', processing: 'Organizing the recorded workflow…', manual: 'The model could not organize this recording. You can still edit and save the recorded steps.', edit: 'Edit',
  stop: 'Stop recording', draft: 'Review skill draft', name: 'Name', instructions: 'Instructions', save: 'Save skill', cancel: 'Cancel',
  empty: 'No saved skills yet', noMatches: 'No matching skills or commands', working: 'Preparing skill draft…',
  saveFailed: 'Could not save the skill. Check the name and try again.', generateFailed: 'Could not prepare the draft. Check the page and your model connection, then retry.',
  recordFailed: 'Could not start recording on this tab. Open a regular web page and try again.', noSteps: 'No actions recorded. Interact with the page before stopping.',
  pageHint: 'Attach the built-in creator and describe your goal in chat.', chatHint: 'Send recent conversation text to your configured model.', recordHint: 'Record actions and cropped screenshots in this tab. Up to four screenshots and step descriptions are sent to your configured model for organization. Form values are not directly recorded.',
  recordingName: 'Recorded browser skill', recordingIntro: 'Repeat these demonstrated actions. Ask for missing inputs and verify that each step succeeds.',
  open: 'Open', click: 'Click', select: 'Select an option in', edit: 'Edit', userInput: ' using a value supplied by the user.'
};
const zh = {
  title: '选择技能或命令', search: '搜索技能和命令', actions: '快捷操作', saved: '已保存的技能与快捷方式',
  page: '把网页变成技能', record: '把操作录成技能', conversation: '把会话存成技能', compact: '压缩会话上下文',
  asBuiltin: '登记为内置技能', live: '正在录制此标签页', discard: '丢弃', step: '步骤', processing: '正在用模型整理录制…', manual: '模型未能整理录制。你仍可编辑和保存已录制的步骤。', edit: '编辑',
  stop: '停止录制', draft: '检查技能草稿', name: '名称', instructions: '操作指令', save: '保存技能', cancel: '取消',
  empty: '还没有保存的技能', noMatches: '没有匹配的技能或命令', working: '正在准备技能草稿…',
  saveFailed: '保存失败。请检查名称后重试。', generateFailed: '无法生成草稿。请检查网页和模型连接后重试。',
  recordFailed: '无法在此标签页录制。请打开普通网页再试。', noSteps: '没有录到操作。请在网页上操作后再停止。',
  pageHint: '引用内置网页技能创建器，然后在对话中说明目标。', chatHint: '将近期会话文本发送给当前模型。', recordHint: '录制此标签页的操作与局部截图；步骤说明及最多四张截图会发给当前模型整理，不直接记录表单值。',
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
  return function SkillsMenu({ locale, tabId, sessionId, currentUrl, history, messages, busy, getPrompts, useSkill, proposal, clearProposal, compact, generate }) {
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
    const [entries, setEntries] = useState([]);
    const [query, setQuery] = useState('');
    const [draft, setDraft] = useState(null);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [recording, setRecording] = useState(false);
    const [saving, setSaving] = useState(false);
    const [steps, setSteps] = useState([]);
    const [phase, setPhase] = useState('');
    const pageUrl = safeSkillUrl(currentUrl);
    const source = react.useMemo(() => conversationSkillSource(history, messages), [history, messages]);
    const contract = globalThis.__CP_CONTRACT__;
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
      setRecording(false);
      setSteps([]);
      setPhase('');
      setDraft(null);
      setStatus('');
      setError('');
      setSaving(false);
      pending.current = false;
      close(false);
      return () => {
        scope.current = null;
        const active = recorder.current;
        recorder.current = null;
        active?.stop().catch(() => {});
      };
    }, [tabId, sessionId]);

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
      if (!open || status) return;
      (draft ? name : search).current?.focus();
    }, [open, Boolean(draft), status]);

    const load = async () => readNativeSkills(chrome.storage.local, contract.workflows.STORAGE_KEY, await getPrompts(), locale);
    async function readEntries() {
      const token = scope.current;
      const next = await load();
      if (scope.current === token) setEntries(next);
    }

    useEffect(() => {
      if (!proposal || busy || pending.current || recording || phase || draft) return;
      setQuery('');
      setError('');
      setDraft(proposal);
      show();
    }, [proposal, busy, recording, phase, Boolean(draft)]);

    async function openMenu() {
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
        setPhase('processing');
        show();
        try {
          const organized = await generateSkillDraft(generate, 'recording', steps, locale || 'en-US');
          if (scope.current === token) setDraft({ ...next, ...organized, steps });
        } catch {
          if (scope.current === token) {
            setDraft({ ...next, steps });
            setError(strings.manual);
          }
        } finally {
          if (scope.current === token) setPhase('review');
        }
      } finally {
        if (scope.current === token) {
          pending.current = false;
          setRecording(false);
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
        try {
          const creator = (await load()).find(entry => entry.id === 'builtin:web-skill-creator');
          if (scope.current === token && creator) { close(false); useSkill(creator); }
        } catch {
          if (scope.current === token) setError(strings.generateFailed);
        } finally {
          if (scope.current === token) pending.current = false;
        }
        return;
      }
      if (action === 'record') {
        setSteps([]);
        const active = createSkillRecorder(chrome, contract.workflows.RECORD_STEP_MESSAGE_TYPE, () => stopRecording(active), next => { if (scope.current === token) setSteps(next); });
        recorder.current = active;
        try {
          await active.start(tabId);
          if (scope.current !== token) return await active.stop();
          setRecording(true);
          setPhase('recording');
          show();
        } catch {
          if (scope.current === token) {
            recorder.current = null;
            setError(strings.recordFailed);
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
        if (scope.current === token) setDraft(next);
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
      const token = scope.current;
      pending.current = true;
      setSaving(true);
      setError('');
      try {
        await saveNativeSkill(chrome.storage.local, contract.workflows.STORAGE_KEY, draft);
        window.dispatchEvent(new Event('prompts-changed'));
        if (scope.current === token) {
          setDraft(null);
          setPhase('');
          setSteps([]);
          if (proposal) clearProposal();
          setQuery('');
          readEntries().catch(() => {});
        }
      } catch {
        if (scope.current === token) setError(strings.saveFailed);
      } finally {
        if (scope.current === token) {
          pending.current = false;
          setSaving(false);
        }
      }
    }

    function discard() {
      setDraft(null);
      setPhase('');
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
    function changeStep(index, patch) {
      const next = patch ? steps.map((step, i) => i === index ? { ...step, ...patch } : step) : steps.filter((_, i) => i !== index);
      setSteps(next);
      setDraft(current => ({ ...current, steps: next }));
    }
    const term = query.trim().toLocaleLowerCase();
    const matches = text => !term || text.toLocaleLowerCase().includes(term);
    const actions = [
      ['page', !tabId || !pageUrl, strings.pageHint], ['record', !tabId || !pageUrl, strings.recordHint],
      ['conversation', !source.length, strings.chatHint], ['compact', !messages.length]
    ].filter(([action]) => matches(strings[action]) || matches(`/${action}`));
    const skills = entries.filter(entry => matches(entry.name));
    const item = (name, label, click, disabled, title, key) => hs('button', {
      className: 'claw-skill-item', type: 'button', disabled, onClick: click, title,
      children: [h('span', { className: 'claw-skill-icon', children: icon(name) }), h('span', { children: label })]
    }, key);
    function keys(event) {
      if (event.key === 'Escape') {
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
        h('button', { ref: trigger, type: 'button', className: 'claw-skill-trigger', onClick: openMenu, disabled: busy && !recording,
          'aria-label': recording ? strings.stop : strings.title, title: recording ? strings.stop : strings.title,
          'aria-expanded': open, 'aria-controls': id, 'aria-haspopup': 'dialog', 'data-recording': recording, children: icon(recording ? 'stop' : 'trigger') }),
        hs('div', {
          ref: popover, id, className: 'claw-skill-popover' + (phase ? ' claw-skill-workbench' : ''), 'data-phase': phase || undefined, role: 'dialog', 'aria-labelledby': `${id}-title`, popover: 'auto', onKeyDown: keys,
          onToggle: event => {
            const visible = event.currentTarget.matches(':popover-open');
            setOpen(visible);
            if (!visible) setQuery('');
          },
          children: [
            hs('header', { className: phase ? 'claw-skill-workbench-header' : undefined, children: [
              h('h2', { id: `${id}-title`, className: 'claw-skill-title', children: phase === 'recording' ? strings.live : phase === 'processing' ? strings.processing : draft ? strings.draft : strings.title }),
              phase === 'recording' && h('span', { className: 'claw-skill-recording-indicator', 'aria-hidden': true })
            ] }),
            phase && h('ol', { className: 'claw-skill-timeline', 'aria-live': phase === 'recording' ? 'polite' : undefined, children: steps.map((step, index) => hs('li', { className: 'claw-skill-step', children: [
              h('span', { className: 'claw-skill-step-order', children: index + 1 }),
              h('div', { className: 'claw-skill-step-copy', children: phase === 'review' && step.action !== 'open' ? h('input', { value: step.label || '', 'aria-label': `${strings.step} ${index + 1}`, maxLength: 120, onChange: event => changeStep(index, { label: event.target.value }) }) : `${strings[step.action]} ${step.label || step.url}` }),
              step.image && h('img', { className: 'claw-skill-step-image', src: step.image, alt: step.label || step.url }),
              phase === 'review' && h('button', { type: 'button', className: 'claw-skill-step-remove', 'aria-label': `${strings.discard} ${strings.step} ${index + 1}`, onClick: () => changeStep(index), children: '×' })
            ] }, step.id || index)) }),
            phase === 'recording' && h('p', { className: 'claw-skill-status', children: strings.recordHint }),
            phase === 'recording' && hs('div', { className: 'claw-skill-workbench-actions', children: [
              h('button', { type: 'button', onClick: cancelRecording, children: strings.discard }),
              h('button', { type: 'button', className: 'claw-skill-primary', onClick: () => stopRecording(recorder.current), children: strings.stop })
            ] }),
            status && h('p', { role: 'status', className: 'claw-skill-status', children: status }),
            error && h('p', { role: 'alert', className: 'claw-skill-status claw-skill-error', children: error }),
            !status && (draft ? hs('form', {
              className: 'claw-skill-form' + (phase ? ' claw-skill-workflow-fields' : ''), onSubmit: save, children: [
                hs('label', { children: [strings.name, h('input', { ref: name, type: 'text', value: draft.name, maxLength: 80, required: true, onChange: event => setDraft({ ...draft, name: event.target.value }) })] }),
                hs('label', { children: [strings.instructions, h('textarea', { value: draft.prompt, rows: 5, required: true, onChange: event => setDraft({ ...draft, prompt: event.target.value }) })] }),
                !phase && !draft.target && hs('button', { type: 'button', className: 'claw-skill-item', 'aria-pressed': !!draft.asBuiltin, onClick: () => setDraft({ ...draft, asBuiltin: !draft.asBuiltin }), children: [h('span', { 'aria-hidden': true, children: draft.asBuiltin ? '☑' : '☐' }), strings.asBuiltin] }),
                hs('footer', { className: 'claw-skill-footer', children: [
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
                ...(skills.length ? skills.map(entry => hs('div', { className: 'claw-skill-entry', children: [item('saved', entry.name, () => { close(false); useSkill(entry); }, busy, undefined, entry.id), (entry.source === 'builtin' || entry.source === 'workflow' && !entry.linked) && h('button', { type: 'button', className: 'claw-skill-step-remove', disabled: busy, 'aria-label': `${strings.edit} ${entry.name}`, onClick: () => { setError(''); setDraft({ ...entry, target: entry }); if (entry.steps?.length) { setSteps(entry.steps); setPhase('review'); } }, children: strings.edit })] }, entry.id)) : [h('div', { className: 'claw-skill-empty', children: strings.empty }, 'empty')])
              ] }),
              !!term && !skills.length && !actions.length && h('div', { className: 'claw-skill-empty', children: strings.noMatches })
            ] }))
          ]
        })
      ]
    });
  };
}
