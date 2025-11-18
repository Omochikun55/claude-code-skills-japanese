/**
 * Security Check Types
 * Type definitions for security audit functionality
 */

export interface SecurityCheckResult {
  category: string;
  status: 'PASS' | 'WARN' | 'FAIL';
  message: string;
  details?: string[];
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface SecurityReport {
  timestamp: Date;
  totalChecks: number;
  passed: number;
  warnings: number;
  failed: number;
  results: SecurityCheckResult[];
  summary: string;
}

export interface LoginAttempt {
  username: string;
  timestamp: Date;
  success: boolean;
  ipAddress: string;
}

export interface NetworkConnection {
  protocol: string;
  localAddress: string;
  localPort: number;
  remoteAddress: string;
  remotePort: number;
  state: string;
  pid?: number;
}

export interface RunningProcess {
  pid: number;
  name: string;
  command: string;
  user: string;
  cpuUsage: number;
  memoryUsage: number;
}

export interface FilePermission {
  path: string;
  mode: string;
  owner: string;
  group: string;
  size: number;
}

export interface SystemResource {
  cpu: {
    usage: number;
    cores: number;
  };
  memory: {
    total: number;
    used: number;
    free: number;
    usagePercent: number;
  };
  disk: {
    total: number;
    used: number;
    free: number;
    usagePercent: number;
  };
}

export interface SecurityCheckOptions {
  checkLoginHistory?: boolean;
  checkNetworkConnections?: boolean;
  checkRunningProcesses?: boolean;
  checkFilePermissions?: boolean;
  checkGitSecrets?: boolean;
  checkSystemResources?: boolean;
  checkTmpScripts?: boolean;
  autoFixPermissions?: boolean;
  logToFile?: boolean;
  logPath?: string;
}

export interface SuspiciousPattern {
  pattern: RegExp;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}
