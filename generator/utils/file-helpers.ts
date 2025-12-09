import * as fs from 'fs';
import * as path from 'path';

/**
 * File system utilities
 */

/**
 * Ensure directory exists
 */
export function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Write file with automatic directory creation
 */
export function writeFile(filePath: string, content: string): void {
  const dir = path.dirname(filePath);
  ensureDir(dir);
  fs.writeFileSync(filePath, content, 'utf-8');
}

/**
 * Read file safely
 */
export function readFile(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (error) {
    return null;
  }
}

/**
 * Check if file exists
 */
export function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}

/**
 * Copy file
 */
export function copyFile(source: string, destination: string): void {
  const dir = path.dirname(destination);
  ensureDir(dir);
  fs.copyFileSync(source, destination);
}

/**
 * Delete file
 */
export function deleteFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

/**
 * List files in directory
 */
export function listFiles(dirPath: string, recursive: boolean = false): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  
  const files: string[] = [];
  const items = fs.readdirSync(dirPath);
  
  items.forEach((item) => {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory() && recursive) {
      files.push(...listFiles(fullPath, recursive));
    } else if (stat.isFile()) {
      files.push(fullPath);
    }
  });
  
  return files;
}

/**
 * Get file extension
 */
export function getExtension(filePath: string): string {
  return path.extname(filePath).toLowerCase();
}

/**
 * Get file name without extension
 */
export function getBaseName(filePath: string): string {
  const ext = path.extname(filePath);
  return path.basename(filePath, ext);
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
