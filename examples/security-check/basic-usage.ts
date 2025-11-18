/**
 * Basic Security Check Usage Example
 */

import {
  runSecurityAudit,
  quickSecurityCheck,
  LoginAttempt,
  NetworkConnection,
  RunningProcess,
  FilePermission,
  SystemResource,
} from '../../src/security-check';

/**
 * Example 1: Basic security check
 */
async function basicSecurityCheck() {
  const loginAttempts: LoginAttempt[] = [
    {
      username: 'admin',
      timestamp: new Date(Date.now() - 3600000),
      success: false,
      ipAddress: '192.168.1.100',
    },
    {
      username: 'admin',
      timestamp: new Date(Date.now() - 3000000),
      success: false,
      ipAddress: '192.168.1.100',
    },
    {
      username: 'user1',
      timestamp: new Date(),
      success: true,
      ipAddress: '192.168.1.50',
    },
  ];

  const networkConnections: NetworkConnection[] = [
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
      localPort: 80,
      remoteAddress: '*',
      remotePort: 0,
      state: 'LISTEN',
      pid: 5678,
    },
  ];

  const runningProcesses: RunningProcess[] = [
    {
      pid: 1,
      name: 'systemd',
      command: '/usr/lib/systemd/systemd',
      user: 'root',
      cpuUsage: 0.1,
      memoryUsage: 0.5,
    },
    {
      pid: 1234,
      name: 'sshd',
      command: '/usr/sbin/sshd -D',
      user: 'root',
      cpuUsage: 0.0,
      memoryUsage: 0.2,
    },
  ];

  const filePermissions: FilePermission[] = [
    {
      path: '/home/user/project/.env',
      mode: '600',
      owner: 'user',
      group: 'user',
      size: 1024,
    },
    {
      path: '/home/user/project/.env.local',
      mode: '644', // Insecure!
      owner: 'user',
      group: 'user',
      size: 512,
    },
  ];

  const systemResources: SystemResource = {
    cpu: {
      usage: 45.2,
      cores: 8,
    },
    memory: {
      total: 16000000000,
      used: 8000000000,
      free: 8000000000,
      usagePercent: 50.0,
    },
    disk: {
      total: 500000000000,
      used: 250000000000,
      free: 250000000000,
      usagePercent: 50.0,
    },
  };

  const report = await runSecurityAudit({
    loginAttempts,
    networkConnections,
    runningProcesses,
    filePermissions,
    systemResources,
  });

  console.log('Security Audit Report:');
  console.log(`Total Checks: ${report.totalChecks}`);
  console.log(`Passed: ${report.passed}`);
  console.log(`Warnings: ${report.warnings}`);
  console.log(`Failed: ${report.failed}`);
  console.log(`\nSummary: ${report.summary}`);
}

/**
 * Example 2: Quick security check
 */
async function quickCheck() {
  const result = await quickSecurityCheck({
    loginAttempts: [
      {
        username: 'admin',
        timestamp: new Date(),
        success: true,
        ipAddress: '127.0.0.1',
      },
    ],
    networkConnections: [],
    runningProcesses: [],
    filePermissions: [],
    systemResources: {
      cpu: { usage: 30, cores: 4 },
      memory: {
        total: 8000000000,
        used: 4000000000,
        free: 4000000000,
        usagePercent: 50,
      },
      disk: {
        total: 256000000000,
        used: 100000000000,
        free: 156000000000,
        usagePercent: 39,
      },
    },
  });

  console.log(`Security Score: ${result.score}/100`);
  console.log(`Severity: ${result.severity}`);
  console.log(`Passed: ${result.passed ? 'YES' : 'NO'}`);
}

/**
 * Example 3: Security check with auto-fix
 */
async function securityCheckWithAutoFix() {
  const filePermissions: FilePermission[] = [
    {
      path: '/project/.env',
      mode: '644', // Will be auto-fixed
      owner: 'user',
      group: 'user',
      size: 1024,
    },
  ];

  const report = await runSecurityAudit(
    {
      filePermissions,
    },
    {
      autoFixPermissions: true,
      checkLoginHistory: false,
      checkNetworkConnections: false,
      checkRunningProcesses: false,
    }
  );

  console.log('Security check completed with auto-fix');
  console.log(report.summary);
}

// Run examples
if (require.main === module) {
  console.log('=== Example 1: Basic Security Check ===\n');
  basicSecurityCheck().then(() => {
    console.log('\n=== Example 2: Quick Check ===\n');
    return quickCheck();
  }).then(() => {
    console.log('\n=== Example 3: Auto-Fix ===\n');
    return securityCheckWithAutoFix();
  });
}
