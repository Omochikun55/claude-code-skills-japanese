/**
 * Security Check Implementations
 * Individual security check functions
 */

import {
  SecurityCheckResult,
  LoginAttempt,
  NetworkConnection,
  RunningProcess,
  FilePermission,
  SystemResource,
  SuspiciousPattern,
} from './types';

/**
 * Check login history for suspicious activity
 */
export function checkLoginHistory(
  attempts: LoginAttempt[],
  maxFailedAttempts: number = 5
): SecurityCheckResult {
  const failedAttempts = attempts.filter((a) => !a.success);
  const recentFailures = failedAttempts.filter(
    (a) => Date.now() - a.timestamp.getTime() < 3600000 // Last hour
  );

  if (recentFailures.length === 0) {
    return {
      category: 'Login History',
      status: 'PASS',
      message: 'No suspicious login activity detected',
      severity: 'LOW',
    };
  }

  if (recentFailures.length >= maxFailedAttempts) {
    return {
      category: 'Login History',
      status: 'FAIL',
      message: `${recentFailures.length} failed login attempts in the last hour`,
      details: recentFailures.map(
        (a) => `${a.timestamp.toISOString()} - ${a.username} from ${a.ipAddress}`
      ),
      severity: 'CRITICAL',
    };
  }

  return {
    category: 'Login History',
    status: 'WARN',
    message: `${recentFailures.length} failed login attempts detected`,
    details: recentFailures.map((a) => `${a.username} from ${a.ipAddress}`),
    severity: 'MEDIUM',
  };
}

/**
 * Check network connections for suspicious ports
 */
export function checkNetworkConnections(
  connections: NetworkConnection[]
): SecurityCheckResult {
  const suspiciousPorts = [4444, 5555, 6666, 7777, 8888, 31337]; // Common backdoor ports
  const listeningPorts = connections.filter((c) => c.state === 'LISTEN');

  const suspicious = listeningPorts.filter((c) =>
    suspiciousPorts.includes(c.localPort)
  );

  if (suspicious.length > 0) {
    return {
      category: 'Network Connections',
      status: 'FAIL',
      message: 'Suspicious listening ports detected',
      details: suspicious.map(
        (c) => `Port ${c.localPort} (${c.protocol}) - PID ${c.pid || 'unknown'}`
      ),
      severity: 'CRITICAL',
    };
  }

  const externalConnections = connections.filter(
    (c) =>
      c.state === 'ESTABLISHED' &&
      !c.remoteAddress.startsWith('127.') &&
      !c.remoteAddress.startsWith('192.168.') &&
      !c.remoteAddress.startsWith('10.')
  );

  if (externalConnections.length > 50) {
    return {
      category: 'Network Connections',
      status: 'WARN',
      message: `High number of external connections: ${externalConnections.length}`,
      severity: 'MEDIUM',
    };
  }

  return {
    category: 'Network Connections',
    status: 'PASS',
    message: `${listeningPorts.length} listening ports, ${externalConnections.length} external connections`,
    severity: 'LOW',
  };
}

/**
 * Check running processes for suspicious activity
 */
export function checkRunningProcesses(
  processes: RunningProcess[]
): SecurityCheckResult {
  const suspiciousProcessNames = [
    'nc',
    'netcat',
    'backdoor',
    'rootkit',
    'keylogger',
    'reverse_shell',
  ];

  const suspicious = processes.filter((p) =>
    suspiciousProcessNames.some((name) =>
      p.name.toLowerCase().includes(name.toLowerCase())
    )
  );

  if (suspicious.length > 0) {
    return {
      category: 'Running Processes',
      status: 'FAIL',
      message: 'Suspicious processes detected',
      details: suspicious.map((p) => `${p.name} (PID ${p.pid}) - ${p.command}`),
      severity: 'CRITICAL',
    };
  }

  const highCpuProcesses = processes.filter((p) => p.cpuUsage > 80);
  const highMemoryProcesses = processes.filter((p) => p.memoryUsage > 80);

  if (highCpuProcesses.length > 3 || highMemoryProcesses.length > 3) {
    return {
      category: 'Running Processes',
      status: 'WARN',
      message: 'High resource usage detected',
      details: [
        ...highCpuProcesses.map((p) => `High CPU: ${p.name} (${p.cpuUsage}%)`),
        ...highMemoryProcesses.map((p) => `High Memory: ${p.name} (${p.memoryUsage}%)`),
      ],
      severity: 'MEDIUM',
    };
  }

  return {
    category: 'Running Processes',
    status: 'PASS',
    message: `${processes.length} processes running normally`,
    severity: 'LOW',
  };
}

/**
 * Check .env file permissions
 */
export function checkEnvFilePermissions(
  files: FilePermission[]
): SecurityCheckResult {
  const envFiles = files.filter((f) => f.path.endsWith('.env'));

  if (envFiles.length === 0) {
    return {
      category: 'File Permissions',
      status: 'PASS',
      message: 'No .env files found',
      severity: 'LOW',
    };
  }

  const insecureFiles = envFiles.filter(
    (f) => f.mode !== '600' && f.mode !== '-rw-------'
  );

  if (insecureFiles.length > 0) {
    return {
      category: 'File Permissions',
      status: 'FAIL',
      message: '.env files with incorrect permissions detected',
      details: insecureFiles.map((f) => `${f.path} (${f.mode})`),
      severity: 'HIGH',
    };
  }

  return {
    category: 'File Permissions',
    status: 'PASS',
    message: `All ${envFiles.length} .env files have correct permissions (600)`,
    severity: 'LOW',
  };
}

/**
 * Check for secrets in Git repository
 */
export function checkGitSecrets(
  gitTrackedFiles: string[],
  suspiciousPatterns: SuspiciousPattern[] = []
): SecurityCheckResult {
  const defaultPatterns: SuspiciousPattern[] = [
    {
      pattern: /\.env$/,
      description: '.env file',
      severity: 'CRITICAL',
    },
    {
      pattern: /\.pem$/,
      description: 'Private key file',
      severity: 'CRITICAL',
    },
    {
      pattern: /\.key$/,
      description: 'Key file',
      severity: 'CRITICAL',
    },
    {
      pattern: /id_rsa$/,
      description: 'SSH private key',
      severity: 'CRITICAL',
    },
    {
      pattern: /credentials\.json$/,
      description: 'Credentials file',
      severity: 'CRITICAL',
    },
  ];

  const patterns = [...defaultPatterns, ...suspiciousPatterns];
  const matches: { file: string; pattern: SuspiciousPattern }[] = [];

  for (const file of gitTrackedFiles) {
    for (const pattern of patterns) {
      if (pattern.pattern.test(file)) {
        matches.push({ file, pattern });
      }
    }
  }

  if (matches.length > 0) {
    return {
      category: 'Git Secrets',
      status: 'FAIL',
      message: 'Sensitive files tracked in Git',
      details: matches.map(
        (m) => `${m.file} - ${m.pattern.description} (${m.pattern.severity})`
      ),
      severity: 'CRITICAL',
    };
  }

  return {
    category: 'Git Secrets',
    status: 'PASS',
    message: 'No sensitive files tracked in Git',
    severity: 'LOW',
  };
}

/**
 * Check system resource usage
 */
export function checkSystemResources(
  resources: SystemResource,
  thresholds: { cpu: number; memory: number; disk: number } = {
    cpu: 80,
    memory: 85,
    disk: 90,
  }
): SecurityCheckResult {
  const issues: string[] = [];

  if (resources.cpu.usage > thresholds.cpu) {
    issues.push(`CPU usage: ${resources.cpu.usage}% (threshold: ${thresholds.cpu}%)`);
  }

  if (resources.memory.usagePercent > thresholds.memory) {
    issues.push(
      `Memory usage: ${resources.memory.usagePercent}% (threshold: ${thresholds.memory}%)`
    );
  }

  if (resources.disk.usagePercent > thresholds.disk) {
    issues.push(
      `Disk usage: ${resources.disk.usagePercent}% (threshold: ${thresholds.disk}%)`
    );
  }

  if (issues.length > 0) {
    return {
      category: 'System Resources',
      status: 'WARN',
      message: 'Resource usage above thresholds',
      details: issues,
      severity: 'MEDIUM',
    };
  }

  return {
    category: 'System Resources',
    status: 'PASS',
    message: 'System resources within normal range',
    details: [
      `CPU: ${resources.cpu.usage}%`,
      `Memory: ${resources.memory.usagePercent}%`,
      `Disk: ${resources.disk.usagePercent}%`,
    ],
    severity: 'LOW',
  };
}

/**
 * Check /tmp directory for suspicious scripts
 */
export function checkTmpScripts(tmpFiles: FilePermission[]): SecurityCheckResult {
  const scriptExtensions = ['.sh', '.py', '.pl', '.rb', '.php'];
  const scripts = tmpFiles.filter((f) =>
    scriptExtensions.some((ext) => f.path.endsWith(ext))
  );

  if (scripts.length === 0) {
    return {
      category: 'Temporary Scripts',
      status: 'PASS',
      message: 'No scripts found in /tmp',
      severity: 'LOW',
    };
  }

  const executableScripts = scripts.filter((f) => f.mode.includes('x'));

  if (executableScripts.length > 0) {
    return {
      category: 'Temporary Scripts',
      status: 'WARN',
      message: `${executableScripts.length} executable scripts found in /tmp`,
      details: executableScripts.map((f) => `${f.path} (${f.mode})`),
      severity: 'MEDIUM',
    };
  }

  return {
    category: 'Temporary Scripts',
    status: 'PASS',
    message: `${scripts.length} non-executable scripts in /tmp`,
    severity: 'LOW',
  };
}
