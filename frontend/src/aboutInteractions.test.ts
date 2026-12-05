import test from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT_CONTENT } from './data/aboutContent.ts';

test('About preserves the approved approach, education, tools, certifications and languages', () => {
  assert.deepEqual(ABOUT_CONTENT.approach.map(item => item.title), [
    'Thoughtful Preparation', 'Coordinated Execution', 'People-Centered Experience',
  ]);
  assert.deepEqual(ABOUT_CONTENT.education, {
    university: 'University of Economics Ho Chi Minh City (UEH)',
    major: 'Event & Leisure Management',
    graduation: '2028',
    gpa: '3.40 / 4.00',
  });
  assert.deepEqual(ABOUT_CONTENT.tools, ['Google Workspace', 'Canva', 'Spreadsheets', 'Microsoft Office (Excel, Word, PowerPoint)']);
  assert.deepEqual(ABOUT_CONTENT.certifications, ['MOS Excel', 'MOS Word', 'MOS PowerPoint']);
  assert.deepEqual(ABOUT_CONTENT.languages, [
    { name: 'Vietnamese', level: 'Native' },
    { name: 'English', level: 'Conversational' },
  ]);
});

test('About groups the approved capabilities under the four editorial themes', () => {
  assert.deepEqual(ABOUT_CONTENT.capabilities.map(group => group.title), [
    'Event Planning & Preparation',
    'Team & On-site Coordination',
    'Project Administration',
    'Communication & Event Hosting',
  ]);

  const descriptions = ABOUT_CONTENT.capabilities.map(group => group.items.join(' | ').toLowerCase());
  const expectedByTheme = [
    ['Master Timelines', 'Event Rundowns', 'Checklists', 'Budget Estimation', 'Concept Development'],
    ['Task Delegation', 'Cross-functional Communication', 'Team & Rehearsal Coordination', 'Vendor Coordination',
      'On-site Operations', 'Team Leadership', 'Execution Support', 'Operational Problem-solving'],
    ['Documentation Tracking', 'Administrative Coordination', 'Stakeholder Follow-up', 'Approval Processes'],
    ['Public Speaking', 'Presentations', 'Event Hosting / MC', 'Guest and Audience Interaction'],
  ];
  expectedByTheme.forEach((expected, index) => {
    for (const skill of expected) {
      assert.ok(descriptions[index].includes(skill.toLowerCase()), `Missing About capability: ${skill}`);
    }
  });
});
