import type { EndpointDefinition, GeneratorConfig } from '../types';

/**
 * TypeScript Type Generator
 * Generates TypeScript interfaces and types
 */
export class TypeScriptGenerator {
  constructor(
    private config: GeneratorConfig,
    private endpoints: EndpointDefinition[]
  ) {}

  /**
   * Generate all TypeScript types
   */
  generateTypes(): string {
    let code = `/**\n * Auto-generated TypeScript Types\n */\n\n`;
    
    // Generate endpoint types
    code += this.generateEndpointTypes();
    
    // Generate request/response types
    code += this.generateRequestResponseTypes();
    
    return code;
  }

  /**
   * Generate endpoint types
   */
  private generateEndpointTypes(): string {
    let code = `// Endpoint Types\n\n`;
    
    code += `export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';\n\n`;
    
    code += `export interface ApiEndpoint {\n`;
    code += `  method: HttpMethod;\n`;
    code += `  path: string;\n`;
    code += `  description: string;\n`;
    code += `  requiresAuth: boolean;\n`;
    code += `}\n\n`;
    
    return code;
  }

  /**
   * Generate request and response types
   */
  private generateRequestResponseTypes(): string {
    let code = `// Request and Response Types\n\n`;
    
    this.endpoints.forEach((endpoint) => {
      const baseName = this.toPascalCase(endpoint.endpoint_name);
      
      // Request type
      if (endpoint.method !== 'GET' && Object.keys(endpoint.request_body).length > 0) {
        code += `export interface ${baseName}Request {\n`;
        Object.entries(endpoint.request_body).forEach(([key, value]) => {
          code += `  ${key}: ${this.inferType(value)};\n`;
        });
        code += `}\n\n`;
      }
      
      // Response type
      if (Object.keys(endpoint.response_structure).length > 0) {
        code += `export interface ${baseName}Response {\n`;
        Object.entries(endpoint.response_structure).forEach(([key, value]) => {
          code += `  ${key}: ${this.inferType(value)};\n`;
        });
        code += `}\n\n`;
      }
    });
    
    return code;
  }

  /**
   * Infer TypeScript type from value
   */
  private inferType(value: any): string {
    if (typeof value === 'string') {
      if (value.includes('[]')) return 'any[]';
      if (value === 'string') return 'string';
      if (value === 'number') return 'number';
      if (value === 'boolean') return 'boolean';
      return 'any';
    }
    
    if (Array.isArray(value)) {
      return 'any[]';
    }
    
    if (typeof value === 'object' && value !== null) {
      return 'any';
    }
    
    return 'any';
  }

  /**
   * Convert to PascalCase
   */
  private toPascalCase(str: string): string {
    return str
      .split(/[-_]/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');
  }
}
