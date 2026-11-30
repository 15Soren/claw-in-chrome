const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

exports.loadSkillModules = async function () {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'claw-skill-modules-'));
  const root = path.join(__dirname, '..', '..');
  fs.writeFileSync(path.join(directory, 'package.json'), '{"type":"module"}');
  const files = ['sidepanel-skill-structure.js', 'sidepanel-skill-capture.js', 'sidepanel-skill-drafts.js', 'sidepanel-skill-prompts.js', 'sidepanel-native-skills.js', 'sidepanel-web-skill-creator.js', 'sidepanel-skill-runtime.js', 'sidepanel-skill-session.js'];
  for (const file of files) fs.copyFileSync(path.join(root, file), path.join(directory, file));
  const result = {};
  try {
    for (const file of files) Object.assign(result, await import(pathToFileURL(path.join(directory, file))));
    return { ...result, cleanup: () => fs.rmSync(directory, { recursive: true, force: true }) };
  } catch (error) { fs.rmSync(directory, { recursive: true, force: true }); throw error; }
};
