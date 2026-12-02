const fs = require('fs').promises;
const path = require('path');

class FixGenerator {
  constructor() {
    this.strategies = [
      'pattern-based',
      'heuristic',
      'template'
    ];
  }

  async generateFix(bugReport) {
    console.log(`Generating fix for bug: ${bugReport.id}`);
    
    try {
      const analysis = await this.analyzeBug(bugReport);
      const fixStrategy = this.selectStrategy(analysis);
      const generatedFix = await this.applyStrategy(fixStrategy, bugReport, analysis);

      return {
        strategy: fixStrategy,
        analysis,
        fix: generatedFix,
        confidence: this.calculateConfidence(analysis, generatedFix),
        createdAt: new Date()
      };

    } catch (error) {
      console.error('Error generating fix:', error);
      return {
        strategy: 'failed',
        analysis: null,
        fix: null,
        confidence: 0,
        error: error.message
      };
    }
  }

  async analyzeBug(bugReport) {
    const analysis = {
      errorType: this.identifyErrorType(bugReport),
      affectedFiles: bugReport.fileLocation ? [bugReport.fileLocation] : [],
      severity: this.assessSeverity(bugReport),
      reproducible: bugReport.reproductionResult?.reproduced || false,
      patterns: []
    };

    if (bugReport.actualBehavior) {
      analysis.patterns = this.extractPatterns(bugReport.actualBehavior);
    }

    return analysis;
  }

  identifyErrorType(bugReport) {
    const description = (bugReport.description || '').toLowerCase();
    
    if (description.includes('null') || description.includes('undefined')) {
      return 'null-reference';
    } else if (description.includes('type') || description.includes('cast')) {
      return 'type-error';
    } else if (description.includes('timeout') || description.includes('hang')) {
      return 'timeout';
    } else if (description.includes('crash') || description.includes('fatal')) {
      return 'crash';
    } else {
      return 'logic-error';
    }
  }

  assessSeverity(bugReport) {
    const critical = ['crash', 'data loss', 'security', 'fatal'];
    const high = ['error', 'exception', 'broken'];
    const description = (bugReport.description || '').toLowerCase();

    if (critical.some(term => description.includes(term))) {
      return 'critical';
    } else if (high.some(term => description.includes(term))) {
      return 'high';
    } else {
      return 'medium';
    }
  }

  extractPatterns(text) {
    const patterns = [];
    
    const errorMatch = text.match(/Error:\s*(.+)/i);
    if (errorMatch) {
      patterns.push({ type: 'error', value: errorMatch[1] });
    }

    const exceptionMatch = text.match(/Exception:\s*(.+)/i);
    if (exceptionMatch) {
      patterns.push({ type: 'exception', value: exceptionMatch[1] });
    }

    return patterns;
  }

  selectStrategy(analysis) {
    if (analysis.errorType === 'null-reference') {
      return 'null-check';
    } else if (analysis.errorType === 'type-error') {
      return 'type-validation';
    } else if (analysis.errorType === 'timeout') {
      return 'timeout-handling';
    } else {
      return 'general';
    }
  }

  async applyStrategy(strategy, bugReport, analysis) {
    const fix = {
      type: strategy,
      description: '',
      changes: [],
      testSuggestions: []
    };

    switch (strategy) {
      case 'null-check':
        fix.description = 'Add null/undefined checks before accessing properties';
        fix.changes.push({
          type: 'add-validation',
          suggestion: 'if (variable !== null && variable !== undefined) { ... }'
        });
        fix.testSuggestions.push('Test with null input', 'Test with undefined input');
        break;

      case 'type-validation':
        fix.description = 'Add type validation and error handling';
        fix.changes.push({
          type: 'add-type-check',
          suggestion: 'if (typeof variable === "expected-type") { ... }'
        });
        fix.testSuggestions.push('Test with wrong type', 'Test with correct type');
        break;

      case 'timeout-handling':
        fix.description = 'Add timeout handling and retry logic';
        fix.changes.push({
          type: 'add-timeout',
          suggestion: 'setTimeout() with error handling and retry mechanism'
        });
        fix.testSuggestions.push('Test with long-running operation', 'Test timeout scenario');
        break;

      default:
        fix.description = 'Review and fix the logic based on expected vs actual behavior';
        fix.changes.push({
          type: 'manual-review',
          suggestion: 'Compare expected and actual behavior to identify the root cause'
        });
        fix.testSuggestions.push('Add unit tests', 'Verify edge cases');
    }

    return fix;
  }

  calculateConfidence(analysis, generatedFix) {
    let confidence = 0.5;

    if (analysis.reproducible) {
      confidence += 0.2;
    }

    if (generatedFix.changes.length > 0) {
      confidence += 0.2;
    }

    if (analysis.patterns.length > 0) {
      confidence += 0.1;
    }

    return Math.min(confidence, 1.0);
  }
}

module.exports = FixGenerator;
