/**
 * String manipulation utilities
 */

/**
 * Convert string to camelCase
 */
export function toCamelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, char) => (char ? char.toUpperCase() : ''))
    .replace(/^[A-Z]/, (char) => char.toLowerCase());
}

/**
 * Convert string to PascalCase
 */
export function toPascalCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

/**
 * Convert string to kebab-case
 */
export function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * Convert string to snake_case
 */
export function toSnakeCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toLowerCase();
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Pluralize a word
 */
export function pluralize(word: string): string {
  if (word.endsWith('y')) {
    return word.slice(0, -1) + 'ies';
  }
  if (word.endsWith('s')) {
    return word + 'es';
  }
  return word + 's';
}

/**
 * Singularize a word
 */
export function singularize(word: string): string {
  if (word.endsWith('ies')) {
    return word.slice(0, -3) + 'y';
  }
  if (word.endsWith('ses')) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s')) {
    return word.slice(0, -1);
  }
  return word;
}

/**
 * Extract path segments from URL path
 */
export function extractPathSegments(path: string): string[] {
  return path
    .split('/')
    .filter((segment) => segment && !segment.startsWith(':'));
}

/**
 * Extract path parameters from URL path
 */
export function extractPathParams(path: string): string[] {
  const matches = path.match(/:(\w+)/g);
  return matches ? matches.map((m) => m.substring(1)) : [];
}

/**
 * Convert path to method name
 * e.g., /api/users/:id -> getUserById
 */
export function pathToMethodName(path: string, method: string): string {
  const segments = extractPathSegments(path);
  const params = extractPathParams(path);
  
  let name = method.toLowerCase();
  
  segments.forEach((segment) => {
    name += capitalize(toCamelCase(segment));
  });
  
  if (params.length > 0) {
    name += 'By';
    params.forEach((param) => {
      name += capitalize(toCamelCase(param));
    });
  }
  
  return name;
}

/**
 * Format comment block
 */
export function formatComment(text: string, indent: number = 0): string {
  const spaces = ' '.repeat(indent);
  const lines = text.split('\n');
  
  let comment = `${spaces}/**\n`;
  lines.forEach((line) => {
    comment += `${spaces} * ${line}\n`;
  });
  comment += `${spaces} */\n`;
  
  return comment;
}

/**
 * Indent code block
 */
export function indent(code: string, level: number = 1, size: number = 2): string {
  const spaces = ' '.repeat(level * size);
  return code
    .split('\n')
    .map((line) => (line ? spaces + line : line))
    .join('\n');
}
