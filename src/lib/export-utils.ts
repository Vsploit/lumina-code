import JSZip from 'jszip';
import { Artifact } from '@/store/appStore';
/**
 * Packages workspace artifacts into a valid JAR structure.
 * .java files -> src/main/java/...
 * .yml, .json, .xml -> src/main/resources/
 */
export async function exportAsJar(artifacts: Artifact[], projectName: string): Promise<void> {
  const zip = new JSZip();
  const cleanProjectName = projectName.replace(/\s+/g, '-').toLowerCase();
  artifacts.forEach((art) => {
    let path = art.fileName;
    const ext = art.fileName.split('.').pop()?.toLowerCase();
    if (ext === 'java') {
      // Basic heuristic: if it looks like a package, try to nest it, otherwise default src path
      path = `src/main/java/${art.fileName}`;
    } else if (['yml', 'yaml', 'json', 'xml', 'properties'].includes(ext || '')) {
      // Configuration files go to resources
      path = `src/main/resources/${art.fileName}`;
    }
    zip.file(path, art.content);
  });
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${cleanProjectName}.jar`);
}
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}