import type { EndpointDefinition, GeneratorConfig } from '../types';
import { groupByCategory } from '../parsers/csv-parser';
import { toPascalCase } from '../utils/string-helpers';

/**
 * Documentation Generator
 * Generates Markdown docs, OpenAPI spec, and Postman collection
 */
export class DocumentationGenerator {
  constructor(
    private config: GeneratorConfig,
    private endpoints: EndpointDefinition[]
  ) {}

  /**
   * Generate Markdown documentation
   */
  generateMarkdown(): string {
    const categories = groupByCategory(this.endpoints);
    
    let md = `# API Documentation\n\n`;
    md += `**Base URL:** \`${this.config.baseUrl}\`\n\n`;
    md += `**Generated:** ${new Date().toISOString()}\n\n`;
    md += `**Total Endpoints:** ${this.endpoints.length}\n\n`;
    
    md += `## Table of Contents\n\n`;
    categories.forEach((_, category) => {
      md += `- [${toPascalCase(category)}](#${category.toLowerCase()})\n`;
    });
    md += `\n---\n\n`;
    
    // Generate sections for each category
    categories.forEach((endpoints, category) => {
      md += this.generateCategorySection(category, endpoints);
      md += `\n---\n\n`;
    });
    
    // Add status codes
    md += this.generateStatusCodesSection();
    
    return md;
  }

  /**
   * Generate category section in Markdown
   */
  private generateCategorySection(category: string, endpoints: EndpointDefinition[]): string {
    let md = `## ${toPascalCase(category)}\n\n`;
    md += `Total endpoints: ${endpoints.length}\n\n`;
    
    endpoints.forEach((endpoint, index) => {
      md += `### ${index + 1}. ${endpoint.description}\n\n`;
      md += `**Endpoint:** \`${endpoint.method} ${endpoint.path}\`\n\n`;
      
      // Request details
      if (endpoint.method !== 'GET') {
        md += `**Request Body:**\n\`\`\`json\n${JSON.stringify(endpoint.request_body, null, 2)}\n\`\`\`\n\n`;
      }
      
      // Response
      md += `**Response:**\n\`\`\`json\n${JSON.stringify(endpoint.response_structure, null, 2)}\n\`\`\`\n\n`;
      
      // Settings
      if (Object.keys(endpoint.settings_schema).length > 0) {
        md += `**Settings:**\n\`\`\`json\n${JSON.stringify(endpoint.settings_schema, null, 2)}\n\`\`\`\n\n`;
      }
      
      // Example
      md += this.generateExample(endpoint);
      md += `\n`;
    });
    
    return md;
  }

  /**
   * Generate example code
   */
  private generateExample(endpoint: EndpointDefinition): string {
    let example = `**Example:**\n\`\`\`javascript\n`;
    
    if (endpoint.requires_file) {
      example += `const formData = new FormData();\n`;
      if (endpoint.multiple_files) {
        example += `files.forEach(file => formData.append('files', file));\n`;
      } else {
        example += `formData.append('file', fileObject);\n`;
      }
      example += `\n`;
    }
    
    let url = endpoint.path.replace(/:(\w+)/g, '${$1}');
    
    example += `const response = await fetch('${this.config.baseUrl}${url}', {\n`;
    example += `  method: '${endpoint.method}',\n`;
    
    if (endpoint.method !== 'GET') {
      if (endpoint.requires_file) {
        example += `  body: formData,\n`;
      } else {
        example += `  headers: { 'Content-Type': 'application/json' },\n`;
        example += `  body: JSON.stringify(${JSON.stringify(endpoint.request_body)}),\n`;
      }
    }
    
    example += `});\n\n`;
    example += `const data = await response.json();\n`;
    example += `console.log(data);\n`;
    example += `\`\`\`\n`;
    
    return example;
  }

  /**
   * Generate status codes section
   */
  private generateStatusCodesSection(): string {
    return `## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 413 | Payload Too Large |
| 500 | Internal Server Error |

`;
  }

  /**
   * Generate OpenAPI 3.0 specification
   */
  generateOpenAPI(): any {
    const categories = groupByCategory(this.endpoints);
    
    const spec: any = {
      openapi: '3.0.0',
      info: {
        title: 'Generated API',
        description: 'Auto-generated API documentation',
        version: this.config.version,
      },
      servers: [
        {
          url: this.config.baseUrl,
          description: 'API Server',
        },
      ],
      paths: {},
      components: {
        schemas: {},
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    };
    
    // Generate paths
    this.endpoints.forEach((endpoint) => {
      const path = endpoint.path;
      const method = endpoint.method.toLowerCase();
      
      if (!spec.paths[path]) {
        spec.paths[path] = {};
      }
      
      spec.paths[path][method] = this.generateOpenAPIPath(endpoint);
    });
    
    return spec;
  }

  /**
   * Generate OpenAPI path object
   */
  private generateOpenAPIPath(endpoint: EndpointDefinition): any {
    const path: any = {
      summary: endpoint.description,
      tags: [endpoint.category],
      parameters: [],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: endpoint.response_structure,
              },
            },
          },
        },
        '400': { description: 'Bad Request' },
        '500': { description: 'Internal Server Error' },
      },
    };
    
    // Add path parameters
    const params = endpoint.path.match(/:(\w+)/g);
    if (params) {
      params.forEach((param) => {
        const paramName = param.substring(1);
        path.parameters.push({
          name: paramName,
          in: 'path',
          required: true,
          schema: { type: 'string' },
        });
      });
    }
    
    // Add request body
    if (endpoint.method !== 'GET' && Object.keys(endpoint.request_body).length > 0) {
      path.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: endpoint.request_body,
            },
          },
        },
      };
    }
    
    // Add file upload
    if (endpoint.requires_file) {
      path.requestBody = {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                file: {
                  type: 'string',
                  format: 'binary',
                },
              },
            },
          },
        },
      };
    }
    
    // Add security
    if (endpoint.requires_auth) {
      path.security = [{ bearerAuth: [] }];
    }
    
    return path;
  }

  /**
   * Generate Postman collection
   */
  generatePostmanCollection(): any {
    const categories = groupByCategory(this.endpoints);
    
    const collection: any = {
      info: {
        name: 'Generated API Collection',
        description: 'Auto-generated Postman collection',
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      },
      item: [],
      variable: [
        {
          key: 'baseUrl',
          value: this.config.baseUrl,
          type: 'string',
        },
      ],
    };
    
    // Generate folder for each category
    categories.forEach((endpoints, category) => {
      const folder: any = {
        name: toPascalCase(category),
        item: [],
      };
      
      endpoints.forEach((endpoint) => {
        folder.item.push(this.generatePostmanRequest(endpoint));
      });
      
      collection.item.push(folder);
    });
    
    return collection;
  }

  /**
   * Generate Postman request
   */
  private generatePostmanRequest(endpoint: EndpointDefinition): any {
    const request: any = {
      name: endpoint.description,
      request: {
        method: endpoint.method,
        header: [],
        url: {
          raw: `{{baseUrl}}${endpoint.path}`,
          host: ['{{baseUrl}}'],
          path: endpoint.path.split('/').filter((p) => p),
        },
      },
    };
    
    // Add body
    if (endpoint.method !== 'GET' && Object.keys(endpoint.request_body).length > 0) {
      request.request.header.push({
        key: 'Content-Type',
        value: 'application/json',
      });
      
      request.request.body = {
        mode: 'raw',
        raw: JSON.stringify(endpoint.request_body, null, 2),
      };
    }
    
    // Add file upload
    if (endpoint.requires_file) {
      request.request.body = {
        mode: 'formdata',
        formdata: [
          {
            key: endpoint.multiple_files ? 'files' : 'file',
            type: 'file',
            src: [],
          },
        ],
      };
    }
    
    // Add auth
    if (endpoint.requires_auth) {
      request.request.auth = {
        type: 'bearer',
        bearer: [
          {
            key: 'token',
            value: '{{token}}',
            type: 'string',
          },
        ],
      };
    }
    
    return request;
  }
}
