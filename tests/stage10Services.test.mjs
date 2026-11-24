import test from 'node:test';
import assert from 'node:assert/strict';

import { environmentService } from '../src/services/environmentService.js';
import { shellInterpreterService } from '../src/services/shellInterpreterService.js';
import { fsService } from '../src/services/fsService.js';

test('Stage 10: Environment Variables Subsystem - defaults, get, set, and delete', () => {
  assert.equal(environmentService.get('OS_NAME'), 'SIS OS Pro');
  assert.equal(environmentService.get('USER'), 'user');
  assert.equal(environmentService.get('HOME'), '/home/user');
  assert.equal(environmentService.get('NON_EXISTENT_VAR', 'fallback'), 'fallback');

  // Set new variable
  environmentService.set('CUSTOM_BUILD_STAGE', 'Stage10');
  assert.equal(environmentService.get('CUSTOM_BUILD_STAGE'), 'Stage10');
  assert.equal(environmentService.has('CUSTOM_BUILD_STAGE'), true);

  // Rejection of invalid variable identifiers
  assert.throws(() => environmentService.set('123_INVALID', 'val'), /Invalid environment variable/);

  // Delete variable
  const deleted = environmentService.delete('CUSTOM_BUILD_STAGE');
  assert.equal(deleted, true);
  assert.equal(environmentService.has('CUSTOM_BUILD_STAGE'), false);
});

test('Stage 10: Variable Expansion Engine - inline $VAR and ${VAR} substitution', () => {
  environmentService.set('PROJECT', 'SIS_OS');
  environmentService.set('EDITION', 'Pro');
  environmentService.setLastExitCode(0);

  const expandedSimple = environmentService.expand('Launching $PROJECT v$EDITION');
  assert.equal(expandedSimple, 'Launching SIS_OS vPro');

  const expandedBraced = environmentService.expand('Path: ${HOME}/Documents/${PROJECT}');
  assert.equal(expandedBraced, 'Path: /home/user/Documents/SIS_OS');

  // Exit code expansion $?
  assert.equal(environmentService.expand('Status code: $?'), 'Status code: 0');
  environmentService.setLastExitCode(127);
  assert.equal(environmentService.expand('Status code: $?'), 'Status code: 127');
  environmentService.setLastExitCode(0);

  // Export command parsing
  environmentService.exportFromString('STAGE_VERSION="2.10.4"');
  assert.equal(environmentService.get('STAGE_VERSION'), '2.10.4');
  environmentService.delete('STAGE_VERSION');
});

test('Stage 10: Pipe Filter Engine - grep, wc, head, tail, sort', () => {
  const dataset = [
    'Apple Mac OS',
    'Microsoft Windows 11',
    'SIS OS Desktop',
    'Ubuntu Linux',
    'Debian GNU/Linux',
    'SIS OS Kernel'
  ];

  // Grep filter
  const sisMatches = shellInterpreterService.applyPipeFilter(dataset, 'grep SIS');
  assert.equal(sisMatches.length, 2);
  assert.ok(sisMatches.every(l => l.includes('SIS')));

  // Invert grep
  const nonSis = shellInterpreterService.applyPipeFilter(dataset, 'grep -v SIS');
  assert.equal(nonSis.length, 4);

  // Line count wc -l
  const count = shellInterpreterService.applyPipeFilter(dataset, 'wc -l');
  assert.equal(count[0], '6');

  // Head and tail
  const head2 = shellInterpreterService.applyPipeFilter(dataset, 'head 2');
  assert.equal(head2.length, 2);
  assert.equal(head2[0], 'Apple Mac OS');

  const tail2 = shellInterpreterService.applyPipeFilter(dataset, 'tail 2');
  assert.equal(tail2.length, 2);
  assert.equal(tail2[1], 'SIS OS Kernel');

  // Sort
  const sorted = shellInterpreterService.applyPipeFilter(['Charlie', 'Alpha', 'Bravo'], 'sort');
  assert.deepEqual(sorted, ['Alpha', 'Bravo', 'Charlie']);
});

test('Stage 10: Output Redirection Parser - overwrite (>) and append (>>)', () => {
  // Overwrite
  const parsed1 = shellInterpreterService.parseRedirection('echo "Hello World" > output.txt');
  assert.equal(parsed1.command, 'echo "Hello World"');
  assert.ok(parsed1.redirection);
  assert.equal(parsed1.redirection.type, 'overwrite');
  assert.equal(parsed1.redirection.targetPath, 'output.txt');

  // Append
  const parsed2 = shellInterpreterService.parseRedirection('ps | grep worker >> /var/log/procs.log');
  assert.equal(parsed2.command, 'ps | grep worker');
  assert.ok(parsed2.redirection);
  assert.equal(parsed2.redirection.type, 'append');
  assert.equal(parsed2.redirection.targetPath, '/var/log/procs.log');

  // No redirection
  const parsed3 = shellInterpreterService.parseRedirection('ls -la /home/user');
  assert.equal(parsed3.command, 'ls -la /home/user');
  assert.equal(parsed3.redirection, null);
});

test('Stage 10: File Redirection Execution - write and append to virtual filesystem', async () => {
  const target = '/home/user/Documents/test_redirect.txt';

  // Write initial lines
  await shellInterpreterService.handleOutputRedirection(['Line One', 'Line Two'], { type: 'overwrite', targetPath: target }, '/home/user');
  const read1 = await fsService.readFile(target);
  assert.equal(read1, 'Line One\nLine Two\n');

  // Append lines
  await shellInterpreterService.handleOutputRedirection(['Line Three'], { type: 'append', targetPath: target }, '/home/user');
  const read2 = await fsService.readFile(target);
  assert.equal(read2, 'Line One\nLine Two\nLine Three\n');

  // Cleanup
  await fsService.delete(target);
});

test('Stage 10: Shell Script Interpreter - multi-line execution with comments and variables', async () => {
  environmentService.set('USER_ROLE', 'DevOps');
  const executedCommands = [];

  const script = `
    # Multi-line automation script
    echo "Starting job for user $USER"
    // Another comment format
    mkdir /tmp/build_dir
    REM Windows batch style comment
    echo "Completed role: $USER_ROLE"
  `;

  const result = await shellInterpreterService.runScript(
    script,
    async (cmd) => {
      executedCommands.push(cmd);
      return [`Executed: ${cmd}`];
    },
    '/home/user'
  );

  assert.equal(result.success, true);
  assert.equal(result.linesExecuted, 3);
  assert.equal(executedCommands.length, 3);
  assert.equal(executedCommands[0], 'echo "Starting job for user user"');
  assert.equal(executedCommands[1], 'mkdir /tmp/build_dir');
  assert.equal(executedCommands[2], 'echo "Completed role: DevOps"');

  environmentService.delete('USER_ROLE');
});
