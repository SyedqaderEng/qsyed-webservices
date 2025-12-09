import * as fs from 'fs';
import * as csv from 'csv-parser';
import type { EndpointDefinition } from '../types';

/**
 * Parse CSV file and convert to EndpointDefinition array
 */
export function parseCSV(filePath: string): Promise<EndpointDefinition[]> {
  return new Promise((resolve, reject) => {
    const endpoints: EndpointDefinition[] = [];
    
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        try {
          const endpoint: EndpointDefinition = {
            category: row.category || '',
            endpoint_name: row.endpoint_name || '',
            method: (row.method?.toUpperCase() || 'GET') as any,
            path: row.path || '',
            description: row.description || '',
            requires_auth: parseBoolean(row.requires_auth),
            requires_file: parseBoolean(row.requires_file),
            multiple_files: parseBoolean(row.multiple_files),
            request_body: parseJSON(row.request_body),
            response_structure: parseJSON(row.response_structure),
            settings_schema: parseJSON(row.settings_schema),
          };
          
          endpoints.push(endpoint);
        } catch (error) {
          console.error(`Error parsing row:`, row, error);
        }
      })
      .on('end', () => {
        resolve(endpoints);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

/**
 * Parse boolean values from CSV
 */
function parseBoolean(value: string | boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true' || value === '1';
  }
  return false;
}

/**
 * Parse JSON string from CSV
 */
function parseJSON(value: string | object): any {
  if (typeof value === 'object') return value;
  if (!value || value === '{}') return {};
  
  try {
    return JSON.parse(value);
  } catch (error) {
    console.warn(`Failed to parse JSON: ${value}`);
    return {};
  }
}

/**
 * Validate endpoint definition
 */
export function validateEndpoint(endpoint: EndpointDefinition): string[] {
  const errors: string[] = [];
  
  if (!endpoint.category) errors.push('Missing category');
  if (!endpoint.endpoint_name) errors.push('Missing endpoint_name');
  if (!endpoint.method) errors.push('Missing method');
  if (!endpoint.path) errors.push('Missing path');
  if (!['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].includes(endpoint.method)) {
    errors.push(`Invalid method: ${endpoint.method}`);
  }
  
  return errors;
}

/**
 * Group endpoints by category
 */
export function groupByCategory(endpoints: EndpointDefinition[]): Map<string, EndpointDefinition[]> {
  const grouped = new Map<string, EndpointDefinition[]>();
  
  endpoints.forEach((endpoint) => {
    const category = endpoint.category;
    if (!grouped.has(category)) {
      grouped.set(category, []);
    }
    grouped.get(category)!.push(endpoint);
  });
  
  return grouped;
}
