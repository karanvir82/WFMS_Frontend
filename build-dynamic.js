#!/usr/bin/env node

const { execSync } = require('child_process');

// Try to get branch from env (CI) or git
let branch = process.env.GITHUB_REF ? process.env.GITHUB_REF.replace('refs/heads/', '') : '';
if (!branch) {
  try {
    branch = execSync('git rev-parse --abbrev-ref HEAD').toString().trim();
  } catch (e) {
    branch = 'main'; // fallback
  }
}

let env = process.env.NEXT_PUBLIC_ENV || branch;
let buildCmd = '';
if (env === 'development' || branch === 'development') {
  buildCmd = 'npm run build:dev';
} else if (env === 'beta' || branch === 'beta') {
  buildCmd = 'npm run build:beta';
} else {
  buildCmd = 'npm run build:prod';
}

console.log(`Running: ${buildCmd}`);
execSync(buildCmd, { stdio: 'inherit' });
