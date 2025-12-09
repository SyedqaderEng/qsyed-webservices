import * as fs from 'fs';
import * as path from 'path';
import type { GeneratorConfig } from '../types';

/**
 * Load generator configuration from file
 */
export function loadConfig(configPath: string): GeneratorConfig {
  const fullPath = path.resolve(__dirname, '..', configPath);
  
  if (!fs.existsSync(fullPath)) {
    console.warn(`Config file not found: ${fullPath}, using defaults`);
    return getDefaultConfig();
  }
  
  try {
    const content = fs.readFileSync(fullPath, 'utf-8');
    const config = JSON.parse(content);
    return { ...getDefaultConfig(), ...config };
  } catch (error) {
    console.error('Error loading config, using defaults:', error);
    return getDefaultConfig();
  }
}

/**
 * Get default configuration
 */
export function getDefaultConfig(): GeneratorConfig {
  return {
    version: '1.0.0',
    baseUrl: 'http://localhost:3000/api',
    outputDirectories: {
      backend: {
        routes: './output/backend/routes',
        controllers: './output/backend/controllers',
        types: './output/backend/types',
      },
      frontend: {
        api: './output/frontend/api',
        types: './output/frontend/types',
        hooks: './output/frontend/hooks',
      },
      docs: './output/docs',
    },
    templateSettings: {
      backend: {
        framework: 'express',
        typescript: true,
        includeValidation: true,
        includeErrorHandling: true,
      },
      frontend: {
        framework: 'react',
        typescript: true,
        includeHooks: true,
        includeTypes: true,
        httpClient: 'fetch',
      },
    },
    codeStyle: {
      indent: 2,
      quotes: 'single',
      semicolons: true,
      trailingComma: 'es5',
    },
  };
}
