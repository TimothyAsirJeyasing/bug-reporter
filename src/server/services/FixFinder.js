const axios = require('axios');

class FixFinder {
  constructor() {
    this.searchSources = [
      'github',
      'stackoverflow',
      'issues'
    ];
  }

  async findFixes(bugReport) {
    console.log(`Finding fixes for bug: ${bugReport.id}`);
    
    const fixes = [];

    try {
      const githubFixes = await this.searchGitHub(bugReport);
      fixes.push(...githubFixes);

      const issueFixes = await this.searchIssues(bugReport);
      fixes.push(...issueFixes);

      const workarounds = await this.searchWorkarounds(bugReport);
      fixes.push(...workarounds);

    } catch (error) {
      console.error('Error finding fixes:', error);
    }

    return fixes;
  }

  async searchGitHub(bugReport) {
    const fixes = [];
    
    try {
      if (!bugReport.repository) {
        return fixes;
      }

      const repoPath = this.extractRepoPath(bugReport.repository);
      const query = this.buildSearchQuery(bugReport);
      
      fixes.push({
        source: 'github',
        type: 'commit',
        title: 'Related commits found',
        description: `Search GitHub for: ${query}`,
        url: `https://github.com/${repoPath}/search?q=${encodeURIComponent(query)}&type=commits`,
        confidence: 'medium'
      });

    } catch (error) {
      console.error('GitHub search error:', error);
    }

    return fixes;
  }

  async searchIssues(bugReport) {
    const fixes = [];
    
    try {
      if (!bugReport.repository) {
        return fixes;
      }

      const repoPath = this.extractRepoPath(bugReport.repository);
      const query = this.buildSearchQuery(bugReport);
      
      fixes.push({
        source: 'github',
        type: 'issue',
        title: 'Related issues found',
        description: `Search issues for: ${query}`,
        url: `https://github.com/${repoPath}/issues?q=${encodeURIComponent(query)}`,
        confidence: 'medium'
      });

    } catch (error) {
      console.error('Issue search error:', error);
    }

    return fixes;
  }

  async searchWorkarounds(bugReport) {
    const fixes = [];
    
    try {
      const query = this.buildSearchQuery(bugReport);
      
      fixes.push({
        source: 'stackoverflow',
        type: 'workaround',
        title: 'Potential workarounds',
        description: `Search Stack Overflow for: ${query}`,
        url: `https://stackoverflow.com/search?q=${encodeURIComponent(query)}`,
        confidence: 'low'
      });

    } catch (error) {
      console.error('Workaround search error:', error);
    }

    return fixes;
  }

  buildSearchQuery(bugReport) {
    const terms = [
      bugReport.title,
      bugReport.description
    ].filter(Boolean).join(' ');

    return terms.substring(0, 200);
  }

  extractRepoPath(repoUrl) {
    const match = repoUrl.match(/github\.com[/:]([\w-]+\/[\w-]+)/);
    return match ? match[1].replace('.git', '') : '';
  }
}

module.exports = FixFinder;
