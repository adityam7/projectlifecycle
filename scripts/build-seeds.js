import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.join(__dirname, '..');
const summaryPath = path.join(projectRoot, 'SummaryContentGuide.md');
const fullGuidePath = path.join(projectRoot, 'FreelanceSoftwareProjectExecutionGuide.md');

const seedsOutputPath = path.join(projectRoot, 'src', 'assets', 'default-seeds.json');
const guideOutputPath = path.join(projectRoot, 'src', 'assets', 'guide-content.json');

const phaseIds = ['scoping', 'planning', 'execution', 'delivery'];

const fallbackSeeds = {
  phases: phaseIds.map((id, index) => ({
    id,
    name: `Phase ${index + 1}`,
    orderIndex: index,
    checklist_bullets: ["Task 1", "Task 2"]
  }))
};

try {
  let defaultSeeds = { phases: [] };
  let guideContent = {
    'scoping': { summary: '', fullGuide: '' },
    'planning': { summary: '', fullGuide: '' },
    'execution': { summary: '', fullGuide: '' },
    'delivery': { summary: '', fullGuide: '' },
    'client-management': { summary: '', fullGuide: '' },
  };

  // Parse SummaryContentGuide.md
  if (fs.existsSync(summaryPath)) {
    const summaryText = fs.readFileSync(summaryPath, 'utf8');
    
    // Extract Phase Summaries and Checklists
    const phaseRegex = /## \*\*Phase \d+: (.*?)\*\*([\s\S]*?)(?=(?:## \*\*Phase \d+: |## Continuous Systems Content|$))/g;
    let match;
    let index = 0;
    while ((match = phaseRegex.exec(summaryText)) !== null && index < 4) {
      const phaseName = match[1].trim();
      const phaseBody = match[2].trim();
      
      const checklistMatch = phaseBody.match(/### \*\*Mandatory Checklist\*\*([\s\S]*?)(?:---|$)/);
      const checklistBullets = [];
      if (checklistMatch && checklistMatch[1]) {
        for (const line of checklistMatch[1].split('\n')) {
          if (line.trim().startsWith('- [ ]')) {
            checklistBullets.push(line.replace('- [ ]', '').trim());
          }
        }
      }
      
      defaultSeeds.phases.push({
        id: phaseIds[index],
        name: phaseName,
        orderIndex: index,
        checklist_bullets: checklistBullets.length > 0 ? checklistBullets : fallbackSeeds.phases[index].checklist_bullets
      });
      
      // Remove the Mandatory Checklist section from the summary since the app renders checklists natively
      const summaryWithoutChecklist = phaseBody
        .replace(/### \*\*Mandatory Checklist\*\*[\s\S]*?(?:---|$)/, '')
        .trim();

      guideContent[phaseIds[index]].summary = summaryWithoutChecklist;
      index++;
    }

    // Extract Client Management Summary (Continuous Systems)
    const clientManagementSummaryMatch = summaryText.match(/## Continuous Systems Content([\s\S]*)$/);
    if (clientManagementSummaryMatch) {
      guideContent['client-management'].summary = clientManagementSummaryMatch[1].trim();
    }
  } else {
    console.warn(`⚠️ ${summaryPath} not found. Using fallback seeds.`);
    defaultSeeds = fallbackSeeds;
  }

  // Parse FreelanceSoftwareProjectExecutionGuide.md
  if (fs.existsSync(fullGuidePath)) {
    const fullGuideText = fs.readFileSync(fullGuidePath, 'utf8');
    
    // Scoping
    const scopingMatch = fullGuideText.match(/## \*\*1\\?\. Project Scoping[\s\S]*?(?=## \*\*2)/);
    if (scopingMatch) guideContent['scoping'].fullGuide = scopingMatch[0].trim();
    
    // Planning
    const planningMatch = fullGuideText.match(/## \*\*2\\?\. Planning[\s\S]*?(?=## \*\*3|## \*\*4)/);
    if (planningMatch) guideContent['planning'].fullGuide = planningMatch[0].trim();
    
    // Execution (Note: numbering in file is 4 out of order sometimes, or 4 for execution)
    const execMatch = fullGuideText.match(/## \*\*4\\?\. Execution[\s\S]*?(?=## \*\*5|## \*\*6)/);
    if (execMatch) guideContent['execution'].fullGuide = execMatch[0].trim();
    
    // Delivery
    const deliveryMatch = fullGuideText.match(/## \*\*6\\?\. Delivery[\s\S]*?(?=## \*\*7|$)/);
    if (deliveryMatch) guideContent['delivery'].fullGuide = deliveryMatch[0].trim();

    // Client Management
    const clientMatch = fullGuideText.match(/## \*\*3\\?\. Client Management[\s\S]*?(?=## \*\*4|## \*\*5|## \*\*6|$)/);
    if (clientMatch) guideContent['client-management'].fullGuide = clientMatch[0].trim();
  } else {
    console.warn(`⚠️ ${fullGuidePath} not found.`);
  }

  // Write files
  fs.mkdirSync(path.dirname(seedsOutputPath), { recursive: true });
  fs.writeFileSync(seedsOutputPath, JSON.stringify(defaultSeeds, null, 2));
  console.log('✅ Successfully compiled default-seeds.json');

  fs.mkdirSync(path.dirname(guideOutputPath), { recursive: true });
  fs.writeFileSync(guideOutputPath, JSON.stringify(guideContent, null, 2));
  console.log('✅ Successfully compiled guide-content.json');

  process.exit(0);

} catch (error) {
  console.error('❌ Build generation failed:', error);
  process.exit(1);
}
