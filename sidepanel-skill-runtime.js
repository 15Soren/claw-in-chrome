export async function runSkillRecipe(skill, args, toolId, tabId, execute, api = chrome) {
  const recipe = skill.recipe;
  const resultText = result => result.toolResults?.map(block => typeof block.content === 'string' ? block.content : JSON.stringify(block.content)).join('\n') || '';
  const run = async (name, input, suffix) => {
    const result = await execute([{ id: `${toolId}-${suffix}`, type: 'tool_use', name, input }]);
    if (result.toolResults?.some(block => block.is_error)) throw new Error(resultText(result));
    return result;
  };
  const current = await api.tabs.get(tabId);
  if (new URL(current.url).origin !== new URL(recipe.entryUrl).origin) {
    await run('navigate', { tabId, url: recipe.entryUrl }, 'entry');
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => { cleanup(); reject(new Error('Recipe entry page did not finish loading')); }, 15000);
      const cleanup = () => { clearTimeout(timeout); api.tabs.onUpdated.removeListener(updated); };
      const updated = (id, info) => { if (id === tabId && info.status === 'complete') { cleanup(); resolve(); } };
      api.tabs.onUpdated.addListener(updated);
      api.tabs.get(tabId).then(tab => { if (tab.status === 'complete') { cleanup(); resolve(); } }, error => { cleanup(); reject(error); });
    });
  }
  const expression = `(async (args) => {\n${recipe.script}\n})(${JSON.stringify(args)})`;
  const result = await run('javascript_tool', { action: 'javascript_exec', text: expression, tabId }, 'execute');
  return resultText(result);
}
