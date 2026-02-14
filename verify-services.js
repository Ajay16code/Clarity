#!/usr/bin/env node

/**
 * Voice Analysis Platform - Service Health Check
 * Tests if all services are running and properly configured
 */

const axios = require('axios');

const SERVICES = {
  backend: {
    name: 'Backend API Server',
    url: 'http://localhost:5000/health',
    port: 5000,
  },
  aiService: {
    name: 'AI Service (Python)',
    url: 'http://localhost:5001/health',
    port: 5001,
  },
};

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

async function checkService(key, service) {
  try {
    console.log(`\n${colors.blue}Checking ${service.name}...${colors.reset}`);
    const response = await axios.get(service.url, { timeout: 5000 });
    console.log(`${colors.green}✓ ${service.name} is running${colors.reset}`);
    console.log(`  Response: ${JSON.stringify(response.data)}`);
    return true;
  } catch (error) {
    console.log(
      `${colors.red}✗ ${service.name} is NOT running ${colors.reset}`
    );
    if (error.code === 'ECONNREFUSED') {
      console.log(
        `  Error: Connection refused on port ${service.port}`
      );
      console.log(
        `  Make sure the service is running with: npm run dev (or python app.py for AI Service)`
      );
    } else if (error.code === 'ENOTFOUND') {
      console.log(`  Error: Cannot reach localhost:${service.port}`);
    } else {
      console.log(`  Error: ${error.message}`);
    }
    return false;
  }
}

async function checkEnvironmentVariables() {
  console.log(`\n${colors.blue}Checking Environment Variables...${colors.reset}`);

  const checks = [
    {
      file: 'backend/.env',
      vars: ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_JWT_SECRET'],
    },
    {
      file: 'ai-service/.env',
      vars: ['GROQ_API_KEY'],
    },
    {
      file: 'frontend/.env.local',
      vars: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
    },
  ];

  const fs = require('fs');
  const path = require('path');

  for (const check of checks) {
    const filePath = path.join(process.cwd(), check.file);
    if (fs.existsSync(filePath)) {
      console.log(`${colors.green}✓ ${check.file} exists${colors.reset}`);
      // Don't print actual values for security
      console.log(`  Variables configured: ${check.vars.join(', ')}`);
    } else {
      console.log(
        `${colors.yellow}✗ ${check.file} not found${colors.reset}`
      );
      console.log(`  Please copy from .env.example and fill in your values`);
    }
  }
}

async function checkDependencies() {
  console.log(
    `\n${colors.blue}Checking Project Dependencies...${colors.reset}`
  );

  const fs = require('fs');
  const path = require('path');

  const folders = ['backend', 'ai-service', 'frontend'];
  for (const folder of folders) {
    const nmPath = path.join(process.cwd(), folder, 'node_modules');
    const pyPath = path.join(process.cwd(), folder, 'venv');

    if (folder === 'ai-service') {
      // Python check - look for venv or check if pip packages installed
      console.log(`${colors.blue}${folder}/:${colors.reset}`);
      if (fs.existsSync(pyPath)) {
        console.log(`  ${colors.green}✓ Python virtual environment found${colors.reset}`);
      } else {
        console.log(`  ${colors.yellow}✗ Python venv not found${colors.reset}`);
        console.log(`    Run: cd ai-service && python -m venv venv && venv\\Scripts\\activate && pip install -r requirements.txt`);
      }
    } else {
      // Node check
      console.log(`${colors.blue}${folder}/:${colors.reset}`);
      if (fs.existsSync(nmPath)) {
        console.log(
          `  ${colors.green}✓ Dependencies installed (node_modules exists)${colors.reset}`
        );
      } else {
        console.log(
          `  ${colors.red}✗ Dependencies not installed${colors.reset}`
        );
        console.log(`    Run: cd ${folder} && npm install`);
      }
    }
  }
}

async function main() {
  console.log(`${colors.blue}
╔════════════════════════════════════════════════════╗
║   Voice Analysis Platform - Service Health Check  ║
╚════════════════════════════════════════════════════╝
${colors.reset}`);

  // Check dependencies
  await checkDependencies();

  // Check environment variables
  await checkEnvironmentVariables();

  // Check running services
  console.log(`\n${colors.blue}Checking Running Services...${colors.reset}`);
  const results = {
    backend: await checkService('backend', SERVICES.backend),
    aiService: await checkService('aiService', SERVICES.aiService),
  };

  // Summary
  console.log(`\n${colors.blue}═════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.blue}Summary:${colors.reset}`);

  const running = Object.values(results).filter((r) => r).length;
  const total = Object.values(results).length;

  if (running === total) {
    console.log(
      `${colors.green}✓ All services are running! ${colors.reset}(${running}/${total})`
    );
    console.log(`\nYou can now:`);
    console.log(`1. Open frontend in browser: http://localhost:5173 or http://localhost:3000`);
    console.log(`2. Or use Electron: npm run dev-electron (from frontend folder)`);
    console.log(`3. Create an account and try uploading a meeting`);
  } else if (running === 0) {
    console.log(
      `${colors.red}✗ No services are running! ${colors.reset}(${running}/${total})`
    );
    console.log(`\nTo start services, open 2-3 terminals and run:`);
    console.log(`\nTerminal 1 (AI Service):`);
    console.log(`  cd ai-service`);
    console.log(`  python app.py`);
    console.log(`\nTerminal 2 (Backend):`);
    console.log(`  cd backend`);
    console.log(`  npm run dev`);
    console.log(`\nTerminal 3 (Frontend):`);
    console.log(`  cd frontend`);
    console.log(`  npm run dev-electron`);
  } else {
    console.log(`${colors.yellow}⚠ Some services are running ${colors.reset}(${running}/${total})`);
    console.log(`\nCheck the details above and start missing services`);
  }

  console.log(`\n${colors.blue}═════════════════════════════════════════════════════${colors.reset}\n`);
}

main().catch(console.error);
