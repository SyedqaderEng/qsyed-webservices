#!/usr/bin/env ts-node
import * as fs from 'fs';
import * as path from 'path';
import { parseCSV } from './parsers/csv-parser';
import { BackendGenerator } from './generators/backend-generator';
import { FrontendGenerator } from './generators/frontend-generator';
import { DocumentationGenerator } from './generators/documentation-generator';
import { TypeScriptGenerator } from './generators/typescript-generator';
import { loadConfig } from './utils/config-loader';
import type { EndpointDefinition, GeneratorConfig } from './types';

/**
 * Main Generator Entry Point
 * This script dynamically generates backend and frontend templates from CSV files
 */
class TemplateGenerator {
  private config: GeneratorConfig;
  private endpoints: EndpointDefinition[] = [];

  constructor(configPath: string = './generator-config.json') {
    this.config = loadConfig(configPath);
  }

  /**
   * Load endpoints from CSV file
   */
  async loadEndpoints(csvPath: string): Promise<void> {
    console.log(`📂 Loading endpoints from: ${csvPath}`);
    this.endpoints = await parseCSV(csvPath);
    console.log(`✅ Loaded ${this.endpoints.length} endpoints`);
  }

  /**
   * Generate all templates
   */
  async generateAll(): Promise<void> {
    console.log('\n🚀 Starting template generation...\n');

    // Create output directories
    this.createOutputDirectories();

    // Generate Backend Templates
    if (this.config.templateSettings.backend) {
      await this.generateBackend();
    }

    // Generate Frontend Templates
    if (this.config.templateSettings.frontend) {
      await this.generateFrontend();
    }

    // Generate Documentation
    await this.generateDocumentation();

    console.log('\n✨ Template generation completed successfully!\n');
  }

  /**
   * Generate backend templates
   */
  private async generateBackend(): Promise<void> {
    console.log('📦 Generating Backend Templates...');
    const generator = new BackendGenerator(this.config, this.endpoints);

    // Generate routes
    const routes = generator.generateRoutes();
    this.writeFile(
      this.config.outputDirectories.backend.routes,
      'index.ts',
      routes
    );
    console.log('  ✓ Routes generated');

    // Generate controllers
    const controllers = generator.generateControllers();
    this.writeFile(
      this.config.outputDirectories.backend.controllers,
      'index.ts',
      controllers
    );
    console.log('  ✓ Controllers generated');

    // Generate individual route files per category
    const categorizedRoutes = generator.generateCategorizedRoutes();
    for (const [category, content] of Object.entries(categorizedRoutes)) {
      this.writeFile(
        this.config.outputDirectories.backend.routes,
        `${category}.routes.ts`,
        content
      );
    }
    console.log('  ✓ Categorized routes generated');
  }

  /**
   * Generate frontend templates
   */
  private async generateFrontend(): Promise<void> {
    console.log('🎨 Generating Frontend Templates...');
    const generator = new FrontendGenerator(this.config, this.endpoints);

    // Generate API client
    const apiClient = generator.generateApiClient();
    this.writeFile(
      this.config.outputDirectories.frontend.api,
      'api-client.ts',
      apiClient
    );
    console.log('  ✓ API client generated');

    // Generate TypeScript types
    const types = generator.generateTypes();
    this.writeFile(
      this.config.outputDirectories.frontend.types,
      'api-types.ts',
      types
    );
    console.log('  ✓ TypeScript types generated');

    // Generate React hooks
    if (this.config.templateSettings.frontend.includeHooks) {
      const hooks = generator.generateHooks();
      this.writeFile(
        this.config.outputDirectories.frontend.hooks,
        'use-api.ts',
        hooks
      );
      console.log('  ✓ React hooks generated');
    }

    // Generate categorized API functions
    const categorizedApi = generator.generateCategorizedApi();
    for (const [category, content] of Object.entries(categorizedApi)) {
      this.writeFile(
        this.config.outputDirectories.frontend.api,
        `${category}-api.ts`,
        content
      );
    }
    console.log('  ✓ Categorized API functions generated');
  }

  /**
   * Generate documentation
   */
  private async generateDocumentation(): Promise<void> {
    console.log('📚 Generating Documentation...');
    const generator = new DocumentationGenerator(this.config, this.endpoints);

    // Generate Markdown documentation
    const markdown = generator.generateMarkdown();
    this.writeFile(this.config.outputDirectories.docs, 'API.md', markdown);
    console.log('  ✓ Markdown documentation generated');

    // Generate OpenAPI spec
    const openapi = generator.generateOpenAPI();
    this.writeFile(
      this.config.outputDirectories.docs,
      'openapi.json',
      JSON.stringify(openapi, null, 2)
    );
    console.log('  ✓ OpenAPI specification generated');

    // Generate Postman collection
    const postman = generator.generatePostmanCollection();
    this.writeFile(
      this.config.outputDirectories.docs,
      'postman-collection.json',
      JSON.stringify(postman, null, 2)
    );
    console.log('  ✓ Postman collection generated');
  }

  /**
   * Create all output directories
   */
  private createOutputDirectories(): void {
    const dirs = [
      this.config.outputDirectories.backend.routes,
      this.config.outputDirectories.backend.controllers,
      this.config.outputDirectories.backend.types,
      this.config.outputDirectories.frontend.api,
      this.config.outputDirectories.frontend.types,
      this.config.outputDirectories.frontend.hooks,
      this.config.outputDirectories.docs,
    ];

    dirs.forEach((dir) => {
      const fullPath = path.resolve(__dirname, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    });
  }

  /**
   * Write file to disk
   */
  private writeFile(directory: string, filename: string, content: string): void {
    const fullPath = path.resolve(__dirname, directory);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    fs.writeFileSync(path.join(fullPath, filename), content, 'utf-8');
  }
}

// CLI Execution
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         🚀 Dynamic Template Generator v1.0.0              ║
║                                                            ║
║  Automatically generate backend and frontend templates    ║
║  from CSV API endpoint definitions                        ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

Usage:
  npm run generate -- <csv-file-path> [config-file-path]
  
Examples:
  npm run generate -- ./sample-endpoints.csv
  npm run generate -- ./my-endpoints.csv ./my-config.json
  
Options:
  <csv-file-path>       Path to CSV file with endpoint definitions (required)
  [config-file-path]    Path to generator config file (optional, default: generator-config.json)

CSV Format:
  The CSV must include these columns:
  - category: API category (e.g., 'upload', 'pdf', 'tools')
  - endpoint_name: Unique identifier for the endpoint
  - method: HTTP method (GET, POST, PUT, DELETE, PATCH)
  - path: API path (e.g., '/upload', '/tools/:toolId')
  - description: Human-readable description
  - requires_auth: Boolean (true/false)
  - requires_file: Boolean (true/false)
  - multiple_files: Boolean (true/false)
  - request_body: JSON string of request body structure
  - response_structure: JSON string of response structure
  - settings_schema: JSON string of tool-specific settings

Generated Output:
  📦 Backend:
    - Express routes (TypeScript)
    - Controllers with validation
    - Type definitions
    
  🎨 Frontend:
    - API client functions
    - TypeScript types/interfaces
    - React hooks (optional)
    
  📚 Documentation:
    - Markdown API documentation
    - OpenAPI 3.0 specification
    - Postman collection
`);
    process.exit(0);
  }

  const csvPath = args[0];
  const configPath = args[1] || './generator-config.json';

  if (!fs.existsSync(csvPath)) {
    console.error(`❌ Error: CSV file not found: ${csvPath}`);
    process.exit(1);
  }

  try {
    const generator = new TemplateGenerator(configPath);
    await generator.loadEndpoints(csvPath);
    await generator.generateAll();
    
    console.log('📋 Summary:');
    console.log(`   CSV File: ${csvPath}`);
    console.log(`   Config: ${configPath}`);
    console.log(`   Output: ./output/`);
    console.log('\n✅ All templates generated successfully!');
    console.log('\n💡 Next steps:');
    console.log('   1. Review generated files in ./output/');
    console.log('   2. Copy backend files to your src/ directory');
    console.log('   3. Copy frontend files to your frontend project');
    console.log('   4. Test and customize as needed\n');
    
  } catch (error) {
    console.error('❌ Error during generation:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { TemplateGenerator };
