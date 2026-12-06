import { readFile, writeFile } from 'node:fs/promises';

const generatedFile = 'client/src/shared/api/generated.ts';
const source = await readFile(generatedFile, 'utf8');
const normalized = source.replaceAll(' as unknown as string', '');

if (normalized !== source) {
    await writeFile(generatedFile, normalized);
}
