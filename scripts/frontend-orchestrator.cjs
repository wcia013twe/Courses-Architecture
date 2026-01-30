#!/usr/bin/env node

/**
 * Frontend Optimization Orchestrator
 * Spawns parallel agents to analyze and optimize authenticated pages
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

const AUTHENTICATED_PAGES = [
  { route: '/dashboard', component: 'DashboardHome', file: 'src/pages/DashboardHome.tsx' },
  { route: '/profile', component: 'ProfilePage', file: 'src/pages/ProfilePage.tsx' },
  { route: '/leaderboard', component: 'LeaderboardPage', file: 'src/pages/LeaderboardPage.tsx' },
  { route: '/journey', component: 'CohortPathPage', file: 'src/pages/CohortPathPage.tsx' },
  { route: '/feed', component: 'FeedPage', file: 'src/pages/FeedPage.tsx' },
  { route: '/settings', component: 'SettingsPage', file: 'src/pages/SettingsPage.tsx' },
  { route: '/level/:levelId', component: 'LevelPage', file: 'src/pages/LevelPage.tsx' },
  { route: '/certifications', component: 'CertificationsPage', file: 'src/pages/CertificationsPage.tsx' },
  { route: '/lesson/:levelId/:lessonId', component: 'Lesson', file: 'src/pages/Lesson.tsx' }
];

function validateSetup() {
  const errors = [];

  // Check if running from project root
  if (!fs.existsSync('src/App.tsx')) {
    errors.push('Must run from project root directory');
  }

  // Check if required directories exist
  if (!fs.existsSync('src/pages')) {
    errors.push('src/pages directory not found');
  }

  // Check if all page files exist
  AUTHENTICATED_PAGES.forEach(page => {
    if (!fs.existsSync(page.file)) {
      errors.push(`Page file not found: ${page.file}`);
    }
  });

  return errors;
}

function generateAgentPrompt(page) {
  const templatePath = path.join(__dirname, 'templates', 'agent-prompt-template.md');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath}`);
  }

  const template = fs.readFileSync(templatePath, 'utf8');

  const date = new Date().toISOString().split('T')[0];

  return template
    .replace(/{{COMPONENT_NAME}}/g, page.component)
    .replace(/{{ROUTE}}/g, page.route)
    .replace(/{{FILE_PATH}}/g, page.file)
    .replace(/{{DATE}}/g, date);
}

async function main() {
  console.log('🎭 Frontend Optimization Orchestrator');
  console.log('=====================================\n');

  // Validate setup
  const errors = validateSetup();
  if (errors.length > 0) {
    console.error('❌ Setup validation failed:\n');
    errors.forEach(err => console.error(`   - ${err}`));
    console.error('\nPlease fix these issues and try again.\n');
    rl.close();
    process.exit(1);
  }

  console.log('✅ Setup validation passed\n');
  console.log(`Found ${AUTHENTICATED_PAGES.length} authenticated pages to analyze\n`);

  AUTHENTICATED_PAGES.forEach((page, idx) => {
    console.log(`${idx + 1}. ${page.route} → ${page.component}`);
  });

  console.log('\n📋 Orchestration Options:');
  console.log('1. Generate all agent prompts (parallel execution)');
  console.log('2. Generate agent prompts for specific pages');
  console.log('3. Show orchestration guide');
  console.log('4. Check existing optimization plans\n');

  const choice = await prompt('Select option (1-4): ');

  switch (choice) {
    case '1':
      generateAllAgentPrompts();
      break;
    case '2':
      await generateSelectivePrompts();
      break;
    case '3':
      showGuide();
      break;
    case '4':
      checkExistingPlans();
      break;
    default:
      console.log('Invalid option');
  }

  rl.close();
}

function generateAllAgentPrompts() {
  console.log('\n🤖 Generating all agent prompts...\n');

  const promptsDir = path.join(__dirname, 'agent-prompts');
  if (!fs.existsSync(promptsDir)) {
    fs.mkdirSync(promptsDir, { recursive: true });
  }

  AUTHENTICATED_PAGES.forEach((page, idx) => {
    const prompt = generateAgentPrompt(page);
    const filename = `${idx + 1}-${page.component.toLowerCase()}-agent.md`;
    const filepath = path.join(promptsDir, filename);

    fs.writeFileSync(filepath, prompt);
    console.log(`✅ Generated: ${filename}`);
  });

  console.log(`\n📁 Agent prompts saved to: scripts/agent-prompts/`);
  console.log('\n📖 Next steps:');
  console.log('1. Open 9 Claude Code sessions (or run sequentially)');
  console.log('2. Copy each prompt from scripts/agent-prompts/ into a session');
  console.log('3. Let agents analyze and create optimization plans');
  console.log('4. Review plans in docs/plans/optimizations/');
  console.log('5. Approve plans by checking approval boxes');
  console.log('6. Tell agents to proceed with implementation\n');
  console.log('📖 Full guide: docs/FRONTEND_ORCHESTRATION_GUIDE.md');
}

async function generateSelectivePrompts() {
  console.log('\nEnter page numbers to generate prompts for (comma-separated, e.g., 1,3,5):');
  const selection = await prompt('Pages: ');

  const selectedIndices = selection.split(',').map(s => parseInt(s.trim()) - 1);
  const validIndices = selectedIndices.filter(i => i >= 0 && i < AUTHENTICATED_PAGES.length);

  if (validIndices.length === 0) {
    console.log('No valid pages selected');
    return;
  }

  console.log(`\n🤖 Generating prompts for ${validIndices.length} pages...\n`);

  const promptsDir = path.join(__dirname, 'agent-prompts');
  if (!fs.existsSync(promptsDir)) {
    fs.mkdirSync(promptsDir, { recursive: true });
  }

  validIndices.forEach((idx) => {
    const page = AUTHENTICATED_PAGES[idx];
    const prompt = generateAgentPrompt(page);
    const filename = `${idx + 1}-${page.component.toLowerCase()}-agent.md`;
    const filepath = path.join(promptsDir, filename);

    fs.writeFileSync(filepath, prompt);
    console.log(`✅ Generated: ${filename}`);
  });

  console.log(`\n📁 Agent prompts saved to: scripts/agent-prompts/`);
}

function showGuide() {
  console.log('\n📖 Opening orchestration guide...\n');
  console.log('Guide location: docs/FRONTEND_ORCHESTRATION_GUIDE.md\n');
  console.log('Run: cat docs/FRONTEND_ORCHESTRATION_GUIDE.md');
}

function checkExistingPlans() {
  const plansDir = path.join(__dirname, '..', 'docs', 'plans', 'optimizations');

  if (!fs.existsSync(plansDir)) {
    console.log('\n❌ No optimization plans directory found');
    console.log('Run option 1 to generate agent prompts first\n');
    return;
  }

  const plans = fs.readdirSync(plansDir).filter(f => f.endsWith('.md'));

  if (plans.length === 0) {
    console.log('\n📋 No optimization plans created yet');
    console.log('Generate agent prompts and run agents to create plans\n');
  } else {
    console.log(`\n📋 Found ${plans.length} optimization plan(s):\n`);
    plans.forEach(plan => console.log(`   - ${plan}`));
    console.log();
  }
}

// Run main
main().catch(console.error);
