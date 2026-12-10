import test from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT_CONTENT } from './data/aboutContent.ts';

test('About preserves the approved approach, education, tools, certifications and languages', () => {
  assert.deepEqual(ABOUT_CONTENT.approach.map(item => item.title), [
    'Understand', 'Plan & Align', 'Deliver',
  ]);
  assert.deepEqual(ABOUT_CONTENT.education, {
    university: 'University of Economics Ho Chi Minh City (UEH)',
    major: 'Event and Leisure Service Management',
    graduation: '2028',
    gpa: '3.40 / 4.00',
  });
  assert.deepEqual(ABOUT_CONTENT.tools, ['Google Workspace', 'Canva', 'Visual Studio Code', 'CapCut']);
  assert.deepEqual(ABOUT_CONTENT.certifications, ['MOS Excel', 'MOS Word', 'MOS PowerPoint']);
  assert.deepEqual(ABOUT_CONTENT.languages, [
    { name: 'Vietnamese', level: 'Native' },
    { name: 'English', level: 'Conversational' },
  ]);
});

test('About groups the approved capabilities under the four editorial themes', () => {
  assert.deepEqual(ABOUT_CONTENT.capabilities.map(group => group.title), [
    'Event Planning & Preparation',
    'Project & Team Coordination',
    'On-site Execution & Problem-solving',
    'Communication & Presentation',
  ]);

  assert.deepEqual(ABOUT_CONTENT.capabilities.map(group => group.items), [
    ['Event Timelines & Rundowns', 'Concept Development', 'Budget Estimation & Resource Planning', 'Event Checklists & Preparation'],
    ['Task Delegation & Progress Tracking', 'Cross-functional Communication', 'Vendor Coordination', 'Team Leadership', 'Project Documentation & Follow-up'],
    ['Rehearsal & Show Flow Coordination', 'On-site Operations', 'Operational Problem-solving', 'Guest & Participant Support'],
    ['Public Speaking & Presentations', 'Event Hosting / MC', 'Team Briefing & Communication', 'Guest & Audience Interaction'],
  ]);
});
