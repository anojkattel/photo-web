import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { randomUUID } from 'node:crypto';

function FileService<T>(fileName: string) {
  // JSON file location
  const dataPath: string = path.join(process.cwd(), 'data', fileName + '.json');

  // Read JSON file
  async function readFile(): Promise<T | null> {
    try {
      const data: string = await fs.readFile(dataPath, 'utf-8');

      return JSON.parse(data) as T;
    } catch (error: unknown) {
      // File does not exist
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return null;
      }

      // Invalid JSON
      if (error instanceof SyntaxError) {
        throw new Error(`${fileName} contains invalid JSON`);
      }

      throw error;
    }
  }

  // Write data into JSON file
  async function writeFile(data: T | null): Promise<T | null> {
    try {
      // Ensure data directory exists
      await fs.mkdir(path.dirname(dataPath), {
        recursive: true,
      });

      // Create unique temporary file
      const temporaryPath = `${dataPath}.${randomUUID()}.tmp`;

      // Write data into temporary file
      await fs.writeFile(temporaryPath, JSON.stringify(data, null, 2), 'utf-8');

      // Replace original JSON file
      await fs.rename(temporaryPath, dataPath);

      return data;
    } catch (error: unknown) {
      throw new Error(
        `Unable to write ${fileName}: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );
    }
  }

  // Return reusable functions
  return {
    readFile,
    writeFile,
  };
}

export default FileService;
