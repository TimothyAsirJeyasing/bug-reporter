/**
 * Safe PR test planner (no shell execution / no cloning).
 * Hosted environments must not run visitor-controlled commands.
 */
class PRTester {
  async testPR(testConfig) {
    console.log(`Planning PR test: ${testConfig.id}`);

    try {
      const prNumber = testConfig.prNumber;
      const repository = testConfig.repository || '';
      const commands = Array.isArray(testConfig.testCommands) && testConfig.testCommands.length
        ? testConfig.testCommands
        : ['npm test'];

      const steps = [
        {
          name: 'Validate PR Input',
          success: Boolean(repository && prNumber),
          output: repository && prNumber
            ? `PR #${prNumber} on ${repository}`
            : 'Repository and PR number are required'
        },
        {
          name: 'Plan Local Verification',
          success: true,
          output: 'Hosted mode does not clone or execute tests. Use these steps locally to verify the fix.'
        }
      ];

      const testResults = commands.map((command) => ({
        command,
        success: true,
        output: `Suggested local command (not executed on host): ${command}`
      }));

      const success = Boolean(repository && prNumber);

      return {
        success,
        steps,
        testResults,
        output: this.formatOutput(steps),
        error: success ? null : 'Missing repository or PR number',
        mode: 'safe-plan',
        localVerifyHint: [
          `git fetch origin pull/${prNumber}/head:pr-${prNumber}`,
          `git checkout pr-${prNumber}`,
          ...commands
        ]
      };
    } catch (error) {
      console.error('Error during PR planning:', error);
      return {
        success: false,
        steps: [],
        testResults: [],
        output: '',
        error: error.message,
        mode: 'safe-plan'
      };
    }
  }

  formatOutput(steps) {
    return steps.map((step) =>
      `=== ${step.name} ===\nSuccess: ${step.success}\n${step.output || ''}`
    ).join('\n\n');
  }
}

module.exports = PRTester;
