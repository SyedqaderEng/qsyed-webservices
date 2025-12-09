import type { EndpointDefinition, GeneratorConfig } from '../types';
import { groupByCategory } from '../parsers/csv-parser';
import { toCamelCase, toPascalCase, toKebabCase } from '../utils/string-helpers';

/**
 * Frontend Template Generator
 * Generates API client, types, and React hooks
 */
export class FrontendGenerator {
  constructor(
    private config: GeneratorConfig,
    private endpoints: EndpointDefinition[]
  ) {}

  /**
   * Generate main API client
   */
  generateApiClient(): string {
    let code = `/**\n * Auto-generated API Client\n * Generated on ${new Date().toISOString()}\n */\n\n`;
    
    code += `const BASE_URL = '${this.config.baseUrl}';\n\n`;
    
    // Generate fetch wrapper
    code += this.generateFetchWrapper();
    code += '\n\n';
    
    // Generate API class
    code += `export class ApiClient {\n`;
    
    this.endpoints.forEach((endpoint) => {
      code += this.generateApiMethod(endpoint);
      code += '\n';
    });
    
    code += `}\n\n`;
    code += `// Export singleton instance\n`;
    code += `export const apiClient = new ApiClient();\n`;
    
    return code;
  }

  /**
   * Generate fetch wrapper utility
   */
  private generateFetchWrapper(): string {
    const httpClient = this.config.templateSettings.frontend.httpClient;
    
    if (httpClient === 'fetch') {
      return `
interface RequestConfig {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  params?: Record<string, any>;
}

async function request<T>(url: string, config: RequestConfig = {}): Promise<T> {
  const { method = 'GET', headers = {}, body, params } = config;
  
  // Build URL with query params
  let fullUrl = \`\${BASE_URL}\${url}\`;
  if (params) {
    const queryString = new URLSearchParams(params).toString();
    fullUrl += \`?\${queryString}\`;
  }
  
  // Prepare request options
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };
  
  // Add body for POST, PUT, PATCH
  if (body && method !== 'GET') {
    if (body instanceof FormData) {
      options.body = body;
      delete options.headers['Content-Type']; // Let browser set it
    } else {
      options.body = JSON.stringify(body);
    }
  }
  
  const response = await fetch(fullUrl, options);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  
  // Handle binary responses
  if (response.headers.get('content-type')?.includes('application/octet-stream')) {
    return response.blob() as any;
  }
  
  return response.json();
}`;
    }
    
    return '// HTTP client not implemented';
  }

  /**
   * Generate a single API method
   */
  private generateApiMethod(endpoint: EndpointDefinition): string {
    const methodName = toCamelCase(endpoint.endpoint_name);
    const params = this.extractPathParams(endpoint.path);
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(endpoint.method);
    
    // Build parameter list
    const paramsList: string[] = [];
    
    // Add path parameters
    params.forEach((param) => {
      paramsList.push(`${param}: string`);
    });
    
    // Add body parameter
    if (hasBody) {
      paramsList.push(`data: any`);
    }
    
    // Add file parameter
    if (endpoint.requires_file) {
      if (endpoint.multiple_files) {
        paramsList.push(`files: File[]`);
      } else {
        paramsList.push(`file: File`);
      }
    }
    
    // Build JSDoc
    let code = `  /**\n   * ${endpoint.description}\n`;
    code += `   * @route ${endpoint.method} ${endpoint.path}\n`;
    code += `   */\n`;
    
    // Method signature
    code += `  async ${methodName}(${paramsList.join(', ')}): Promise<any> {\n`;
    
    // Build URL
    let urlPath = endpoint.path;
    params.forEach((param) => {
      urlPath = urlPath.replace(`:${param}`, `\${${param}}`);
    });
    
    code += `    const url = \`${urlPath}\`;\n`;
    
    // Build request
    if (endpoint.requires_file) {
      code += `    const formData = new FormData();\n`;
      if (endpoint.multiple_files) {
        code += `    files.forEach(file => formData.append('files', file));\n`;
      } else {
        code += `    formData.append('file', file);\n`;
      }
      
      if (hasBody) {
        code += `    formData.append('data', JSON.stringify(data));\n`;
      }
      
      code += `    return request(url, { method: '${endpoint.method}', body: formData });\n`;
    } else if (hasBody) {
      code += `    return request(url, { method: '${endpoint.method}', body: data });\n`;
    } else {
      code += `    return request(url, { method: '${endpoint.method}' });\n`;
    }
    
    code += `  }\n`;
    
    return code;
  }

  /**
   * Generate categorized API functions
   */
  generateCategorizedApi(): Record<string, string> {
    const categories = groupByCategory(this.endpoints);
    const result: Record<string, string> = {};
    
    categories.forEach((endpoints, category) => {
      result[toKebabCase(category)] = this.generateCategoryApi(category, endpoints);
    });
    
    return result;
  }

  /**
   * Generate API functions for a category
   */
  private generateCategoryApi(category: string, endpoints: EndpointDefinition[]): string {
    let code = `/**\n * ${toPascalCase(category)} API Functions\n */\n\n`;
    code += `import { apiClient } from './api-client';\n`;
    code += `import type * as Types from '../types/api-types';\n\n`;
    
    endpoints.forEach((endpoint) => {
      const methodName = toCamelCase(endpoint.endpoint_name);
      code += `export const ${methodName} = apiClient.${methodName}.bind(apiClient);\n`;
    });
    
    return code;
  }

  /**
   * Generate TypeScript types
   */
  generateTypes(): string {
    let code = `/**\n * Auto-generated TypeScript Types\n */\n\n`;
    
    // Generate request types
    code += `// Request Types\n`;
    this.endpoints.forEach((endpoint) => {
      if (endpoint.method !== 'GET' && Object.keys(endpoint.request_body).length > 0) {
        const typeName = `${toPascalCase(endpoint.endpoint_name)}Request`;
        code += this.generateTypeDefinition(typeName, endpoint.request_body);
        code += '\n';
      }
    });
    
    // Generate response types
    code += `\n// Response Types\n`;
    this.endpoints.forEach((endpoint) => {
      if (Object.keys(endpoint.response_structure).length > 0) {
        const typeName = `${toPascalCase(endpoint.endpoint_name)}Response`;
        code += this.generateTypeDefinition(typeName, endpoint.response_structure);
        code += '\n';
      }
    });
    
    return code;
  }

  /**
   * Generate a single type definition
   */
  private generateTypeDefinition(name: string, structure: Record<string, any>): string {
    let code = `export interface ${name} {\n`;
    
    Object.entries(structure).forEach(([key, value]) => {
      const type = this.inferType(value);
      code += `  ${key}: ${type};\n`;
    });
    
    code += `}\n`;
    return code;
  }

  /**
   * Infer TypeScript type from value
   */
  private inferType(value: any): string {
    if (typeof value === 'string') {
      // Try to infer from string description
      if (value.includes('[]')) return 'any[]';
      if (value === 'string') return 'string';
      if (value === 'number') return 'number';
      if (value === 'boolean') return 'boolean';
      return 'any';
    }
    
    if (Array.isArray(value)) {
      if (value.length > 0) {
        return `${this.inferType(value[0])}[]`;
      }
      return 'any[]';
    }
    
    if (typeof value === 'object' && value !== null) {
      return 'any'; // Could generate nested interfaces
    }
    
    return 'any';
  }

  /**
   * Generate React hooks
   */
  generateHooks(): string {
    let code = `/**\n * Auto-generated React Hooks\n */\n\n`;
    code += `import { useState, useCallback } from 'react';\n`;
    code += `import { apiClient } from '../api/api-client';\n\n`;
    
    this.endpoints.forEach((endpoint) => {
      code += this.generateHook(endpoint);
      code += '\n\n';
    });
    
    return code;
  }

  /**
   * Generate a single React hook
   */
  private generateHook(endpoint: EndpointDefinition): string {
    const hookName = `use${toPascalCase(endpoint.endpoint_name)}`;
    const methodName = toCamelCase(endpoint.endpoint_name);
    
    let code = `/**\n * Hook for ${endpoint.description}\n */\n`;
    code += `export function ${hookName}() {\n`;
    code += `  const [loading, setLoading] = useState(false);\n`;
    code += `  const [error, setError] = useState<Error | null>(null);\n`;
    code += `  const [data, setData] = useState<any>(null);\n\n`;
    
    code += `  const execute = useCallback(async (...args: any[]) => {\n`;
    code += `    setLoading(true);\n`;
    code += `    setError(null);\n`;
    code += `    try {\n`;
    code += `      const result = await apiClient.${methodName}(...args);\n`;
    code += `      setData(result);\n`;
    code += `      return result;\n`;
    code += `    } catch (err) {\n`;
    code += `      const error = err instanceof Error ? err : new Error('Unknown error');\n`;
    code += `      setError(error);\n`;
    code += `      throw error;\n`;
    code += `    } finally {\n`;
    code += `      setLoading(false);\n`;
    code += `    }\n`;
    code += `  }, []);\n\n`;
    
    code += `  return { execute, loading, error, data };\n`;
    code += `}\n`;
    
    return code;
  }

  /**
   * Extract path parameters
   */
  private extractPathParams(path: string): string[] {
    const matches = path.match(/:(\w+)/g);
    if (!matches) return [];
    return matches.map((m) => m.substring(1));
  }
}
