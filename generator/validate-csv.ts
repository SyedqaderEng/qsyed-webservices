#!/usr/bin/env ts-node
import * as fs from 'fs';
import { parseCSV, validateEndpoint } from './parsers/csv-parser';

/**
 * CSV Validator
 * Validates CSV files before running the generator
 */

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BLUE = '\x1b[36m';
const RESET = '\x1b[0m';

async function validateCSVFile(csvPath: string) {
  console.log(`${BLUE}🔍 Validating CSV file: ${csvPath}${RESET}\n`);

  // Check if file exists
  if (!fs.existsSync(csvPath)) {
    console.error(`${RED}❌ File not found: ${csvPath}${RESET}`);
    process.exit(1);
  }

  try {
    // Parse CSV
    const endpoints = await parseCSV(csvPath);
    
    console.log(`${GREEN}✓ CSV parsed successfully${RESET}`);
    console.log(`${BLUE}  Total endpoints: ${endpoints.length}${RESET}\n`);

    // Validate each endpoint
    let errorCount = 0;
    let warningCount = 0;

    endpoints.forEach((endpoint, index) => {
      const errors = validateEndpoint(endpoint);
      
      if (errors.length > 0) {
        errorCount++;
        console.log(`${RED}❌ Row ${index + 1}: ${endpoint.endpoint_name || 'unnamed'}${RESET}`);
        errors.forEach((error) => {
          console.log(`   ${error}`);
        });
        console.log();
      }

      // Additional warnings
      const warnings: string[] = [];

      if (!endpoint.description) {
        warnings.push('Missing description');
      }

      if (endpoint.method !== 'GET' && Object.keys(endpoint.request_body).length === 0) {
        warnings.push('No request body defined for non-GET request');
      }

      if (Object.keys(endpoint.response_structure).length === 0) {
        warnings.push('No response structure defined');
      }

      if (warnings.length > 0) {
        warningCount++;
        console.log(`${YELLOW}⚠️  Row ${index + 1}: ${endpoint.endpoint_name}${RESET}`);
        warnings.forEach((warning) => {
          console.log(`   ${warning}`);
        });
        console.log();
      }
    });

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log(`${BLUE}📊 Validation Summary${RESET}\n`);
    console.log(`Total endpoints: ${endpoints.length}`);
    console.log(`${errorCount > 0 ? RED : GREEN}Errors: ${errorCount}${RESET}`);
    console.log(`${warningCount > 0 ? YELLOW : GREEN}Warnings: ${warningCount}${RESET}`);
    console.log('='.repeat(60) + '\n');

    // Category breakdown
    const categories = new Map<string, number>();
    endpoints.forEach((endpoint) => {
      const count = categories.get(endpoint.category) || 0;
      categories.set(endpoint.category, count + 1);
    });

    console.log(`${BLUE}📦 Categories:${RESET}`);
    categories.forEach((count, category) => {
      console.log(`  ${category}: ${count} endpoints`);
    });
    console.log();

    // Method breakdown
    const methods = new Map<string, number>();
    endpoints.forEach((endpoint) => {
      const count = methods.get(endpoint.method) || 0;
      methods.set(endpoint.method, count + 1);
    });

    console.log(`${BLUE}🔧 HTTP Methods:${RESET}`);
    methods.forEach((count, method) => {
      console.log(`  ${method}: ${count} endpoints`);
    });
    console.log();

    // File upload endpoints
    const fileUploadCount = endpoints.filter((e) => e.requires_file).length;
    if (fileUploadCount > 0) {
      console.log(`${BLUE}📁 File Upload Endpoints: ${fileUploadCount}${RESET}\n`);
    }

    // Auth required endpoints
    const authRequiredCount = endpoints.filter((e) => e.requires_auth).length;
    console.log(`${BLUE}🔐 Auth Required: ${authRequiredCount} endpoints${RESET}\n`);

    if (errorCount > 0) {
      console.log(`${RED}❌ Validation failed. Please fix the errors above.${RESET}`);
      process.exit(1);
    } else {
      console.log(`${GREEN}✅ Validation passed! CSV is ready for generation.${RESET}`);
      
      if (warningCount > 0) {
        console.log(`${YELLOW}⚠️  There are ${warningCount} warnings. Review them before proceeding.${RESET}`);
      }
      
      console.log(`\n${BLUE}💡 Next step: Run the generator${RESET}`);
      console.log(`   ./run.sh ${csvPath}\n`);
    }

  } catch (error) {
    console.error(`${RED}❌ Error during validation:${RESET}`, error);
    process.exit(1);
  }
}

// CLI execution
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log(`
${BLUE}╔════════════════════════════════════════════════════════════╗${RESET}
${BLUE}║                                                            ║${RESET}
${BLUE}║              🔍 CSV Validator v1.0.0                      ║${RESET}
${BLUE}║                                                            ║${RESET}
${BLUE}╚════════════════════════════════════════════════════════════╝${RESET}

Usage:
  npm run validate -- <csv-file-path>
  
Example:
  npm run validate -- sample-endpoints.csv
  ts-node validate-csv.ts my-endpoints.csv
`);
  process.exit(0);
}

validateCSVFile(args[0]);
