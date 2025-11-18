/**
 * Security Report Generator
 * Generate detailed security audit reports
 */

import { SecurityCheckResult, SecurityReport } from './types';

/**
 * Generate a comprehensive security report
 */
export function generateSecurityReport(
  results: SecurityCheckResult[]
): SecurityReport {
  const passed = results.filter((r) => r.status === 'PASS').length;
  const warnings = results.filter((r) => r.status === 'WARN').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;

  const summary = generateSummary(passed, warnings, failed);

  return {
    timestamp: new Date(),
    totalChecks: results.length,
    passed,
    warnings,
    failed,
    results,
    summary,
  };
}

/**
 * Generate summary text
 */
function generateSummary(
  passed: number,
  warnings: number,
  failed: number
): string {
  const total = passed + warnings + failed;

  if (failed > 0) {
    return `CRITICAL: ${failed} security checks failed, ${warnings} warnings, ${passed}/${total} passed`;
  }

  if (warnings > 0) {
    return `WARNING: ${warnings} security warnings found, ${passed}/${total} checks passed`;
  }

  return `SUCCESS: All ${total} security checks passed`;
}

/**
 * Generate markdown report
 */
export function generateMarkdownReport(report: SecurityReport): string {
  const lines: string[] = [];

  lines.push('# Security Audit Report');
  lines.push('');
  lines.push(`**Date**: ${report.timestamp.toISOString()}`);
  lines.push(`**Total Checks**: ${report.totalChecks}`);
  lines.push(`**Status**: ${report.summary}`);
  lines.push('');

  lines.push('## Summary');
  lines.push('');
  lines.push(`- ✅ Passed: ${report.passed}`);
  lines.push(`- ⚠️  Warnings: ${report.warnings}`);
  lines.push(`- ❌ Failed: ${report.failed}`);
  lines.push('');

  // Failed checks
  const failed = report.results.filter((r) => r.status === 'FAIL');
  if (failed.length > 0) {
    lines.push('## ❌ Failed Checks');
    lines.push('');
    failed.forEach((result) => {
      lines.push(`### ${result.category}`);
      lines.push(`**Severity**: ${result.severity}`);
      lines.push(`**Message**: ${result.message}`);
      if (result.details && result.details.length > 0) {
        lines.push('');
        lines.push('**Details**:');
        result.details.forEach((detail) => {
          lines.push(`- ${detail}`);
        });
      }
      lines.push('');
    });
  }

  // Warnings
  const warnings = report.results.filter((r) => r.status === 'WARN');
  if (warnings.length > 0) {
    lines.push('## ⚠️  Warnings');
    lines.push('');
    warnings.forEach((result) => {
      lines.push(`### ${result.category}`);
      lines.push(`**Severity**: ${result.severity}`);
      lines.push(`**Message**: ${result.message}`);
      if (result.details && result.details.length > 0) {
        lines.push('');
        lines.push('**Details**:');
        result.details.forEach((detail) => {
          lines.push(`- ${detail}`);
        });
      }
      lines.push('');
    });
  }

  // Passed checks
  const passed = report.results.filter((r) => r.status === 'PASS');
  if (passed.length > 0) {
    lines.push('## ✅ Passed Checks');
    lines.push('');
    passed.forEach((result) => {
      lines.push(`- **${result.category}**: ${result.message}`);
    });
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('*Generated with Claude Code Security Check*');

  return lines.join('\n');
}

/**
 * Generate JSON report
 */
export function generateJSONReport(report: SecurityReport): string {
  return JSON.stringify(report, null, 2);
}

/**
 * Generate console output with colors
 */
export function generateConsoleOutput(report: SecurityReport): string {
  const lines: string[] = [];

  lines.push('='.repeat(60));
  lines.push('SECURITY AUDIT REPORT');
  lines.push('='.repeat(60));
  lines.push('');
  lines.push(`Date: ${report.timestamp.toLocaleString()}`);
  lines.push(`Total Checks: ${report.totalChecks}`);
  lines.push('');

  lines.push(`Passed:   ${report.passed}`);
  lines.push(`Warnings: ${report.warnings}`);
  lines.push(`Failed:   ${report.failed}`);
  lines.push('');

  if (report.failed > 0) {
    lines.push('CRITICAL ISSUES FOUND:');
    lines.push('-'.repeat(60));
    report.results
      .filter((r) => r.status === 'FAIL')
      .forEach((result) => {
        lines.push(`[FAIL] ${result.category}`);
        lines.push(`  ${result.message}`);
        if (result.details) {
          result.details.forEach((detail) => {
            lines.push(`  - ${detail}`);
          });
        }
        lines.push('');
      });
  }

  if (report.warnings > 0) {
    lines.push('WARNINGS:');
    lines.push('-'.repeat(60));
    report.results
      .filter((r) => r.status === 'WARN')
      .forEach((result) => {
        lines.push(`[WARN] ${result.category}`);
        lines.push(`  ${result.message}`);
        lines.push('');
      });
  }

  lines.push('='.repeat(60));
  lines.push(report.summary);
  lines.push('='.repeat(60));

  return lines.join('\n');
}

/**
 * Calculate security score (0-100)
 */
export function calculateSecurityScore(report: SecurityReport): number {
  const totalChecks = report.totalChecks;
  if (totalChecks === 0) return 100;

  // Weighted scoring: FAIL = -3 points, WARN = -1 point, PASS = 0
  const score =
    100 - (report.failed * 30 + report.warnings * 10) / totalChecks;

  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Get severity level of entire report
 */
export function getReportSeverity(
  report: SecurityReport
): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  if (report.failed > 0) {
    const criticalCount = report.results.filter(
      (r) => r.status === 'FAIL' && r.severity === 'CRITICAL'
    ).length;

    if (criticalCount > 0) return 'CRITICAL';
    return 'HIGH';
  }

  if (report.warnings > 5) return 'MEDIUM';
  if (report.warnings > 0) return 'LOW';

  return 'LOW';
}
