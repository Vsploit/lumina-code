import { Artifact } from '@/store/appStore';
export function parseArtifactsFromMarkdown(content: string): Omit<Artifact, 'id'>[] {
  const codeBlockRegex = /```(\w+)?(?::([\w.-]+))?\n([\s\S]*?)```/g;
  const artifacts: Omit<Artifact, 'id'>[] = [];
  let match;
  while ((match = codeBlockRegex.exec(content)) !== null) {
    let language = match[1]?.toLowerCase() || 'text';
    const fileName = match[2] || `file-${artifacts.length + 1}.${language === 'typescript' ? 'ts' : language}`;
    const codeContent = match[3].trim();
    // Minecraft-specific language mapping for Monaco/Highlight compatibility
    if (language === 'yaml') language = 'yml';
    if (language === 'gradle') language = 'groovy';
    if (language === 'kotlin') language = 'kt';
    // Heuristic detection based on filename if language is missing
    if (language === 'text' || !language) {
      const ext = fileName.split('.').pop()?.toLowerCase();
      if (ext === 'java') language = 'java';
      else if (ext === 'json') language = 'json';
      else if (ext === 'yml' || ext === 'yaml') language = 'yml';
      else if (ext === 'gradle') language = 'groovy';
      else if (ext === 'xml') language = 'xml';
    }
    if (codeContent) {
      artifacts.push({
        fileName,
        language,
        content: codeContent,
      });
    }
  }
  return artifacts;
}