import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const root = path.join(path.dirname(__filename), '../src');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) results = results.concat(walk(file));
    else results.push(file);
  });
  return results;
}

const files = walk(root);
files.forEach(f => {
  if (f.endsWith('.ts') || f.endsWith('.tsx')) {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/import React(?:, \{\s*(.*?)\s*\})? from 'react';/g, (match, group1) => {
      if (group1) return `import { ${group1} } from 'react';`;
      return '';
    });
    content = content.replace(/import \{ StateCreator \} from 'zustand';/g, "import { type StateCreator } from 'zustand';");
    fs.writeFileSync(f, content);
  }
});
