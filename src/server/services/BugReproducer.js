const path = require('path');
const fs = require('fs').promises;

/**
 * Safe bug analysis (no shell execution / no arbitrary command running).
 * Hosted environments must not execute visitor-controlled commands.
 */
class BugReproducer {
  constructor() {
    this.workDir = path.join(__dirname, '../../temp/reproductions');
  }

  async reproduce(bugReport) {
    console.log(`Analyzing bug: ${bugReport.id}`);

    try {
      await this.ensureWorkDir();

      const steps = [];
      const analysis = this.analyzeReport(bugReport);

      steps.push({
        name: 'Validate Report',
        success: true,
        output: `Title and description validated. Severity hint: ${analysis.severity}`
      });

      steps.push({
        name: 'Analyze Reproduction Steps',
        success: true,
        output: analysis.stepsSummary
      });

      steps.push({
        name: 'Heuristic Reproduction Check',
        success: analysis.likelyReproducible,
        output: analysis.reproductionNotes
      });

      return {
        reproduced: analysis.likelyReproducible,
        steps,
        output: analysis.reproductionNotes,
        error: null,
        mode: 'safe-analysis'
      };
    } catch (error) {
      console.error('Error during analysis:', error);
      return {
        reproduced: false,
        steps: [],
        output: '',
        error: error.message,
        mode: 'safe-analysis'
      };
    }
  }

  analyzeReport(bugReport) {
    const description = `${bugReport.title || ''} ${bugReport.description || ''} ${bugReport.actualBehavior || ''}`.toLowerCase();
    const steps = Array.isArray(bugReport.stepsToReproduce) ? bugReport.stepsToReproduce : [];

    let severity = 'medium';
    if (/crash|fatal|data loss|security|null|undefined/.test(description)) {
      severity = 'high';
    }

    const likelyReproducible = Boolean(
      bugReport.title &&
      bugReport.description &&
      (steps.length > 0 || bugReport.actualBehavior)
    );

    const stepsSummary = steps.length
      ? `Received ${steps.length} reproduction step(s). Steps are recorded for review (not executed on the host).`
      : 'No reproduction steps provided. Analysis uses title/description only.';

    const reproductionNotes = likelyReproducible
      ? `Report looks actionable. Expected: "${bugReport.expectedBehavior || 'n/a'}". Actual: "${bugReport.actualBehavior || 'n/a'}".`
      : 'Not enough detail to treat as reproducible. Add steps and expected/actual behavior.';

    return { severity, likelyReproducible, stepsSummary, reproductionNotes };
  }

  async ensureWorkDir() {
    try {
      await fs.mkdir(this.workDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create work directory:', error);
    }
  }
}

module.exports = BugReproducer;
