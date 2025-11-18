/**
 * Security Check Module
 * Main entry point for security audit functionality
 */

export * from './types';
export * from './checkers';
export * from './reporter';

import {
  checkLoginHistory,
  checkNetworkConnections,
  checkRunningProcesses,
  checkEnvFilePermissions,
  checkGitSecrets,
  checkSystemResources,
  checkTmpScripts,
} from './checkers';

import {
  generateSecurityReport,
  generateMarkdownReport,
  generateJSONReport,
  generateConsoleOutput,
  calculateSecurityScore,
  getReportSeverity,
} from './reporter';

import {
  SecurityCheckResult,
  SecurityReport,
  SecurityCheckOptions,
  LoginAttempt,
  NetworkConnection,
  RunningProcess,
  FilePermission,
  SystemResource,
} from './types';

/**
 * Run comprehensive security audit
 */
export async function runSecurityAudit(
  data: {
    loginAttempts?: LoginAttempt[];
    networkConnections?: NetworkConnection[];
    runningProcesses?: RunningProcess[];
    filePermissions?: FilePermission[];
    gitTrackedFiles?: string[];
    systemResources?: SystemResource;
    tmpFiles?: FilePermission[];
  },
  options: SecurityCheckOptions = {}
): Promise<SecurityReport> {
  const results: SecurityCheckResult[] = [];

  // 1. Check login history
  if (options.checkLoginHistory !== false && data.loginAttempts) {
    results.push(checkLoginHistory(data.loginAttempts));
  }

  // 2. Check network connections
  if (options.checkNetworkConnections !== false && data.networkConnections) {
    results.push(checkNetworkConnections(data.networkConnections));
  }

  // 3. Check running processes
  if (options.checkRunningProcesses !== false && data.runningProcesses) {
    results.push(checkRunningProcesses(data.runningProcesses));
  }

  // 4. Check file permissions
  if (options.checkFilePermissions !== false && data.filePermissions) {
    results.push(checkEnvFilePermissions(data.filePermissions));
  }

  // 5. Check Git secrets
  if (options.checkGitSecrets !== false && data.gitTrackedFiles) {
    results.push(checkGitSecrets(data.gitTrackedFiles));
  }

  // 6. Check system resources
  if (options.checkSystemResources !== false && data.systemResources) {
    results.push(checkSystemResources(data.systemResources));
  }

  // 7. Check /tmp scripts
  if (options.checkTmpScripts !== false && data.tmpFiles) {
    results.push(checkTmpScripts(data.tmpFiles));
  }

  const report = generateSecurityReport(results);

  // Auto-fix permissions if enabled
  if (options.autoFixPermissions && data.filePermissions) {
    await autoFixEnvPermissions(data.filePermissions);
  }

  // Log to file if enabled
  if (options.logToFile && options.logPath) {
    await logReport(report, options.logPath);
  }

  return report;
}

/**
 * Auto-fix .env file permissions
 */
async function autoFixEnvPermissions(
  files: FilePermission[]
): Promise<void> {
  const envFiles = files.filter((f) => f.path.endsWith('.env'));
  const insecureFiles = envFiles.filter(
    (f) => f.mode !== '600' && f.mode !== '-rw-------'
  );

  for (const file of insecureFiles) {
    console.log(`Fixing permissions for ${file.path}`);
    // In real implementation, would execute: chmod 600 ${file.path}
  }
}

/**
 * Log report to file
 */
async function logReport(
  report: SecurityReport,
  logPath: string
): Promise<void> {
  const markdown = generateMarkdownReport(report);
  console.log(`Logging security report to ${logPath}`);
  // In real implementation, would write to file
}

/**
 * Quick security check with default options
 */
export async function quickSecurityCheck(
  data: Parameters<typeof runSecurityAudit>[0]
): Promise<{
  report: SecurityReport;
  score: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  passed: boolean;
}> {
  const report = await runSecurityAudit(data);
  const score = calculateSecurityScore(report);
  const severity = getReportSeverity(report);
  const passed = report.failed === 0;

  return {
    report,
    score,
    severity,
    passed,
  };
}

// Re-export for convenience
export {
  checkLoginHistory,
  checkNetworkConnections,
  checkRunningProcesses,
  checkEnvFilePermissions,
  checkGitSecrets,
  checkSystemResources,
  checkTmpScripts,
  generateSecurityReport,
  generateMarkdownReport,
  generateJSONReport,
  generateConsoleOutput,
  calculateSecurityScore,
  getReportSeverity,
};
