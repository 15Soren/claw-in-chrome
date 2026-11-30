export function structuredFields(draft, setDraft, strings, h, hs, preview) {
  const set = (field, value) => setDraft(current => ({ ...current, [field]: value }));
  const inputs = draft.inputs || [], workflow = draft.workflow || [], evidence = draft.steps || [];
  const card = (title, count, children) => hs('details', { className: 'claw-skill-review-card', open: true, children: [hs('summary', { children: [h('span', { children: title }), h('span', { children: count })] }), ...children] }, title);
  const recorded = evidence.length > 0;
  return [
    hs('label', { children: [strings.description, h('textarea', { value: draft.description || '', rows: 2, maxLength: 1000, onChange: event => set('description', event.target.value) })] }),
    ...(recorded || workflow.length ? [card(strings.workflow, `${workflow.length}`, [h('div', { className: 'claw-skill-review-steps', children: workflow.map((step, index) => {
      const sources = step.sourceStepIds?.length ? evidence.filter(source => step.sourceStepIds.includes(source.id)) : evidence.slice(Math.floor(index * evidence.length / workflow.length), Math.floor((index + 1) * evidence.length / workflow.length));
      const shots = sources.filter(source => source.image);
      return hs('div', { className: 'claw-skill-review-step', children: [h('span', { className: 'claw-skill-step-order', children: String(index + 1).padStart(2, '0') }), hs('div', { children: [
        h('textarea', { value: step.instruction, rows: Math.max(2, Math.ceil(step.instruction.length / 32)), 'aria-label': `${strings.step} ${index + 1}`, onChange: event => {
          const next = workflow.map((item, i) => i === index ? { ...item, instruction: event.target.value } : item);
          setDraft(current => ({ ...current, workflow: next, prompt: next.map(item => item.instruction).join('\n') }));
        } }),
        h('div', { className: 'claw-skill-step-shots', children: shots.map(source => h('button', { type: 'button', onClick: () => preview(source.image), 'aria-label': strings.showEvidence, children: h('img', { src: source.image, alt: source.description || source.label || source.url }) }, source.id)) })
      ] })] }, index);
    }) })])] : []),
    ...(inputs.length ? [card(strings.parameters, `${inputs.length}`, inputs.map(input => hs('div', { className: 'claw-skill-readonly-parameter', title: input.description || strings.parameterHint, children: [h('span', { children: input.label }), h('span', { children: input.kind === 'secret' ? strings.secret : input.default || '—' })] }, input.name)))] : []),
    ...(!recorded ? [hs('label', { children: [strings.instructions, h('textarea', { value: draft.prompt, rows: 8, required: true, onChange: event => set('prompt', event.target.value) })] })] : []),
    hs('label', { children: [strings.notes, h('textarea', { value: draft.notes || '', rows: 3, maxLength: 6000, onChange: event => set('notes', event.target.value) })] }),
    ...(draft.recipe ? [hs('details', { className: 'claw-skill-review-card claw-skill-recipe', children: [h('summary', { children: strings.recipe }), h('p', { children: draft.recipe.entryUrl }), h('pre', { children: draft.recipe.script })] })] : [])
  ];
}
