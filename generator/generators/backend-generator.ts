import type { EndpointDefinition, GeneratorConfig } from '../types';
import { groupByCategory } from '../parsers/csv-parser';
import { toCamelCase, toPascalCase, toKebabCase } from '../utils/string-helpers';

/**
 * Backend Template Generator
 * Generates Express routes, controllers, and types
 */
export class BackendGenerator {
  constructor(
    private config: GeneratorConfig,
    private endpoints: EndpointDefinition[]
  ) {}

  /**
   * Generate main routes index file
   */
  generateRoutes(): string {
    const categories = groupByCategory(this.endpoints);
    
    let code = `import { Router } from 'express';\n`;
    
    // Import category routers
    categories.forEach((_, category) => {
      code += `import ${toCamelCase(category)}Router from './${toKebabCase(category)}.routes';\n`;
    });
    
    code += `\nconst router = Router();\n\n`;
    code += `// Register category routes\n`;
    
    categories.forEach((_, category) => {
      code += `router.use('/${toKebabCase(category)}', ${toCamelCase(category)}Router);\n`;
    });
    
    code += `\nexport default router;\n`;
    
    return code;
  }

  /**
   * Generate categorized routes (one file per category)
   */
  generateCategorizedRoutes(): Record<string, string> {
    const categories = groupByCategory(this.endpoints);
    const result: Record<string, string> = {};
    
    categories.forEach((endpoints, category) => {
      result[toKebabCase(category)] = this.generateCategoryRoute(category, endpoints);
    });
    
    return result;
  }

  /**
   * Generate a single category route file
   */
  private generateCategoryRoute(category: string, endpoints: EndpointDefinition[]): string {
    const categoryName = toCamelCase(category);
    const controllerName = toPascalCase(category);
    
    let code = `import { Router } from 'express';\n`;
    code += `import * as ${categoryName}Controller from '../controllers/${toKebabCase(category)}.controller';\n`;
    
    if (this.config.templateSettings.backend.includeValidation) {
      code += `import { validateRequest } from '../middleware/validation';\n`;
    }
    
    code += `\nconst router = Router();\n\n`;
    code += `/**\n * ${toPascalCase(category)} Routes\n */\n\n`;
    
    endpoints.forEach((endpoint) => {
      const methodName = toCamelCase(endpoint.endpoint_name);
      const routePath = this.extractRoutePath(endpoint.path);
      
      code += `// ${endpoint.description}\n`;
      code += `router.${endpoint.method.toLowerCase()}('${routePath}'`;
      
      if (this.config.templateSettings.backend.includeValidation && 
          (endpoint.method === 'POST' || endpoint.method === 'PUT')) {
        code += `, validateRequest(${categoryName}Controller.${methodName}Schema)`;
      }
      
      code += `, ${categoryName}Controller.${methodName});\n\n`;
    });
    
    code += `export default router;\n`;
    
    return code;
  }

  /**
   * Generate controllers
   */
  generateControllers(): string {
    const categories = groupByCategory(this.endpoints);
    let code = '';
    
    categories.forEach((endpoints, category) => {
      const categoryController = this.generateCategoryController(category, endpoints);
      code += `\n// ${toPascalCase(category)} Controller\n`;
      code += categoryController;
      code += '\n\n';
    });
    
    return code;
  }

  /**
   * Generate a single category controller
   */
  private generateCategoryController(category: string, endpoints: EndpointDefinition[]): string {
    let code = `import { Request, Response, NextFunction } from 'express';\n`;
    code += `import { asyncHandler } from '../utils/async-handler';\n`;
    code += `import type { ${toPascalCase(category)}Service } from '../services/${toKebabCase(category)}.service';\n\n`;
    
    endpoints.forEach((endpoint) => {
      code += this.generateControllerMethod(endpoint);
      code += '\n\n';
    });
    
    return code;
  }

  /**
   * Generate a single controller method
   */
  private generateControllerMethod(endpoint: EndpointDefinition): string {
    const methodName = toCamelCase(endpoint.endpoint_name);
    const params = this.extractPathParams(endpoint.path);
    
    let code = `/**\n * ${endpoint.description}\n`;
    code += ` * @route ${endpoint.method} ${endpoint.path}\n`;
    code += ` */\n`;
    code += `export const ${methodName} = asyncHandler(\n`;
    code += `  async (req: Request, res: Response, next: NextFunction) => {\n`;
    
    // Extract parameters
    if (params.length > 0) {
      code += `    const { ${params.join(', ')} } = req.params;\n`;
    }
    
    if (endpoint.method !== 'GET') {
      code += `    const body = req.body;\n`;
    }
    
    if (endpoint.requires_file) {
      if (endpoint.multiple_files) {
        code += `    const files = req.files as Express.Multer.File[];\n`;
      } else {
        code += `    const file = req.file as Express.Multer.File;\n`;
      }
    }
    
    code += `\n    // TODO: Implement business logic here\n`;
    code += `    // Example:\n`;
    code += `    // const result = await service.${methodName}(${params[0] || 'body'});\n\n`;
    
    code += `    res.status(200).json({\n`;
    code += `      success: true,\n`;
    code += `      message: '${endpoint.description}',\n`;
    code += `      data: {}, // Replace with actual data\n`;
    code += `    });\n`;
    code += `  }\n`;
    code += `);\n`;
    
    // Add validation schema if needed
    if (this.config.templateSettings.backend.includeValidation && 
        (endpoint.method === 'POST' || endpoint.method === 'PUT')) {
      code += `\n// Validation schema for ${methodName}\n`;
      code += `export const ${methodName}Schema = {\n`;
      code += `  body: ${JSON.stringify(endpoint.request_body, null, 2)},\n`;
      code += `};\n`;
    }
    
    return code;
  }

  /**
   * Extract route path (remove leading category if present)
   */
  private extractRoutePath(path: string): string {
    // Remove /api prefix if present
    let routePath = path.replace(/^\/api/, '');
    
    // For categorized routes, we might want to simplify the path
    // e.g., /tools/pdf-merge -> /pdf-merge if we're in the tools router
    
    return routePath || '/';
  }

  /**
   * Extract path parameters from route path
   */
  private extractPathParams(path: string): string[] {
    const matches = path.match(/:(\w+)/g);
    if (!matches) return [];
    return matches.map((m) => m.substring(1));
  }
}
