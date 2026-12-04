import { spawnSync } from 'node:child_process';

const run = (args) => spawnSync('npx', args, { encoding: 'utf8' });
const result = run(['vitest', 'run', '--reporter=json']);
const json = JSON.parse(result.stdout.slice(result.stdout.indexOf('{')));
const tests = json.testResults.flatMap((file) => file.assertionResults);
console.log('CHECKS');
for (const test of tests) console.log(`  ${test.status === 'passed' ? 'PASS' : 'FAIL'}  ${test.title}`);
const failed = tests.filter((test) => test.status !== 'passed').length;
console.log(`\n${tests.length - failed} of ${tests.length} passed.\n`);
console.log('WORKED EXAMPLE 1: change request to Epic');
process.stdout.write(run(['tsx', 'src/demo.ts']).stdout);
console.log('\nWORKED EXAMPLE 2: Epics per High Level Assembly');
process.stdout.write(run(['tsx', 'src/demo-routing.ts']).stdout);
process.exit(failed ? 1 : 0);
