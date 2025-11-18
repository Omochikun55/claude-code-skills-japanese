/**
 * Advanced Security Check Usage Examples
 */

import {
  runSecurityAudit,
  generateMarkdownReport,
  generateConsoleOutput,
  calculateSecurityScore,
  checkLoginHistory,
  checkNetworkConnections,
  checkGitSecrets,
  SuspiciousPattern,
} from '../../src/security-check';

/**
 * Example 1: Custom suspicious patterns for Git secrets
 */
async function customGitSecretsCheck() {
  const gitTrackedFiles = [
    'src/config.ts',
    'README.md',
    '.github/workflows/ci.yml',
    'package.json',
  ];

  const customPatterns: SuspiciousPattern[] = [
    {
      pattern: /config\.ts$/,
      description: 'Configuration file',
      severity: 'MEDIUM',
    },
    {
      pattern: /secrets.*\.json$/,
      description: 'Secrets JSON file',
      severity: 'CRITICAL',
    },
  ];

  const result = checkGitSecrets(gitTrackedFiles, customPatterns);

  console.log('Git Secrets Check:');
  console.log(`Status: ${result.status}`);
  console.log(`Message: ${result.message}`);
  console.log(`Severity: ${result.severity}`);
}

/**
 * Example 2: Monitoring suspicious network activity
 */
async function monitorNetworkActivity() {
  const connections = [
    {
      protocol: 'tcp',
      localAddress: '0.0.0.0',
      localPort: 4444, // Suspicious port!
      remoteAddress: '*',
      remotePort: 0,
      state: 'LISTEN',
      pid: 9999,
    },
    {
      protocol: 'tcp',
      localAddress: '192.168.1.100',
      localPort: 54321,
      remoteAddress: '1.2.3.4',
      remotePort: 80,
      state: 'ESTABLISHED',
    },
  ];

  const result = checkNetworkConnections(connections);

  console.log('Network Connection Check:');
  console.log(`Status: ${result.status}`);
  console.log(`Message: ${result.message}`);

  if (result.details) {
    console.log('Details:');
    result.details.forEach((detail) => console.log(`  - ${detail}`));
  }
}

/**
 * Example 3: Detecting brute force attacks
 */
async function detectBruteForce() {
  // Simulate 10 failed login attempts in the last hour
  const now = Date.now();
  const loginAttempts = Array.from({ length: 10 }, (_, i) => ({
    username: 'admin',
    timestamp: new Date(now - (i * 300000)), // Every 5 minutes
    success: false,
    ipAddress: '203.0.113.42',
  }));

  const result = checkLoginHistory(loginAttempts, 5);

  console.log('Brute Force Detection:');
  console.log(`Status: ${result.status}`);
  console.log(`Message: ${result.message}`);
  console.log(`Severity: ${result.severity}`);

  if (result.details) {
    console.log(`\nFailed attempts (${result.details.length}):`);
    result.details.slice(0, 3).forEach((detail) => console.log(`  ${detail}`));
    if (result.details.length > 3) {
      console.log(`  ... and ${result.details.length - 3} more`);
    }
  }
}

/**
 * Example 4: Comprehensive security audit with reporting
 */
async function comprehensiveAudit() {
  const report = await runSecurityAudit({
    loginAttempts: [
      {
        username: 'admin',
        timestamp: new Date(Date.now() - 1800000),
        success: false,
        ipAddress: '192.168.1.100',
      },
      {
        username: 'admin',
        timestamp: new Date(Date.now() - 1200000),
        success: false,
        ipAddress: '192.168.1.100',
      },
    ],
    networkConnections: [
      {
        protocol: 'tcp',
        localAddress: '0.0.0.0',
        localPort: 22,
        remoteAddress: '*',
        remotePort: 0,
        state: 'LISTEN',
        pid: 1234,
      },
      {
        protocol: 'tcp',
        localAddress: '0.0.0.0',
        localPort: 5555, // Suspicious!
        remoteAddress: '*',
        remotePort: 0,
        state: 'LISTEN',
        pid: 6666,
      },
    ],
    runningProcesses: [
      {
        pid: 1,
        name: 'systemd',
        command: '/usr/lib/systemd/systemd',
        user: 'root',
        cpuUsage: 0.5,
        memoryUsage: 1.0,
      },
      {
        pid: 9999,
        name: 'nc', // Suspicious!
        command: 'nc -l -p 5555',
        user: 'hacker',
        cpuUsage: 10.0,
        memoryUsage: 5.0,
      },
    ],
    filePermissions: [
      {
        path: '/app/.env',
        mode: '600',
        owner: 'app',
        group: 'app',
        size: 2048,
      },
      {
        path: '/app/.env.production',
        mode: '644', // Insecure!
        owner: 'app',
        group: 'app',
        size: 1024,
      },
    ],
    gitTrackedFiles: [
      'src/index.ts',
      'README.md',
      '.env', // Should not be tracked!
      'id_rsa', // Private key!
    ],
    systemResources: {
      cpu: { usage: 85.0, cores: 4 }, // High CPU!
      memory: {
        total: 8000000000,
        used: 7200000000,
        free: 800000000,
        usagePercent: 90.0, // High memory!
      },
      disk: {
        total: 256000000000,
        used: 240000000000,
        free: 16000000000,
        usagePercent: 93.75, // High disk usage!
      },
    },
    tmpFiles: [
      {
        path: '/tmp/suspicious.sh',
        mode: '755', // Executable!
        owner: 'root',
        group: 'root',
        size: 4096,
      },
    ],
  });

  const score = calculateSecurityScore(report);

  console.log('\n=== COMPREHENSIVE SECURITY AUDIT ===\n');
  console.log(`Security Score: ${score}/100`);
  console.log(`\nConsole Output:\n`);
  console.log(generateConsoleOutput(report));
  console.log(`\nMarkdown Report:\n`);
  console.log(generateMarkdownReport(report));
}

/**
 * Example 5: Scheduled security monitoring
 */
async function scheduledMonitoring() {
  console.log('Starting scheduled security monitoring...');

  // In production, this would run periodically (e.g., every hour)
  const interval = setInterval(async () => {
    const report = await runSecurityAudit(
      {
        // Collect current system data
        loginAttempts: [],
        networkConnections: [],
        runningProcesses: [],
        filePermissions: [],
        systemResources: {
          cpu: { usage: Math.random() * 100, cores: 4 },
          memory: {
            total: 8000000000,
            used: Math.random() * 8000000000,
            free: 0,
            usagePercent: Math.random() * 100,
          },
          disk: {
            total: 256000000000,
            used: Math.random() * 256000000000,
            free: 0,
            usagePercent: Math.random() * 100,
          },
        },
      },
      {
        logToFile: true,
        logPath: '/var/log/security-audit.log',
      }
    );

    if (report.failed > 0) {
      console.log(`[ALERT] Security issues detected: ${report.failed} failures`);
      // Send alert notification
    } else if (report.warnings > 0) {
      console.log(`[WARNING] Security warnings: ${report.warnings}`);
    } else {
      console.log('[OK] All security checks passed');
    }
  }, 3600000); // Every hour

  // For demo, stop after 3 iterations
  setTimeout(() => {
    clearInterval(interval);
    console.log('Monitoring stopped');
  }, 10000);
}

// Run examples
if (require.main === module) {
  (async () => {
    console.log('=== Example 1: Custom Git Secrets Check ===\n');
    await customGitSecretsCheck();

    console.log('\n=== Example 2: Network Activity Monitoring ===\n');
    await monitorNetworkActivity();

    console.log('\n=== Example 3: Brute Force Detection ===\n');
    await detectBruteForce();

    console.log('\n=== Example 4: Comprehensive Audit ===');
    await comprehensiveAudit();

    console.log('\n=== Example 5: Scheduled Monitoring ===\n');
    await scheduledMonitoring();
  })();
}
