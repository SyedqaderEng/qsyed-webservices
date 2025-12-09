/**
 * Core types for the template generator
 */

export interface EndpointDefinition {
  category: string;
  endpoint_name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  requires_auth: boolean;
  requires_file: boolean;
  multiple_files: boolean;
  request_body: Record<string, any>;
  response_structure: Record<string, any>;
  settings_schema: Record<string, any>;
}

export interface GeneratorConfig {
  version: string;
  baseUrl: string;
  outputDirectories: {
    backend: {
      routes: string;
      controllers: string;
      types: string;
    };
    frontend: {
      api: string;
      types: string;
      hooks: string;
    };
    docs: string;
  };
  templateSettings: {
    backend: {
      framework: 'express' | 'fastify' | 'koa';
      typescript: boolean;
      includeValidation: boolean;
      includeErrorHandling: boolean;
    };
    frontend: {
      framework: 'react' | 'vue' | 'angular' | 'vanilla';
      typescript: boolean;
      includeHooks: boolean;
      includeTypes: boolean;
      httpClient: 'fetch' | 'axios' | 'xhr';
    };
  };
  codeStyle: {
    indent: number;
    quotes: 'single' | 'double';
    semicolons: boolean;
    trailingComma: 'none' | 'es5' | 'all';
  };
}

export interface RouteDefinition {
  method: string;
  path: string;
  handler: string;
  middleware?: string[];
}

export interface ControllerDefinition {
  name: string;
  methods: ControllerMethod[];
}

export interface ControllerMethod {
  name: string;
  endpoint: EndpointDefinition;
  validation?: string;
}

export interface ApiFunction {
  name: string;
  endpoint: EndpointDefinition;
  parameters: Parameter[];
  returnType: string;
}

export interface Parameter {
  name: string;
  type: string;
  required: boolean;
  description?: string;
}

export interface TypeDefinition {
  name: string;
  fields: Field[];
  isInterface?: boolean;
}

export interface Field {
  name: string;
  type: string;
  optional?: boolean;
  description?: string;
}
