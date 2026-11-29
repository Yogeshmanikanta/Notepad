export async function shareFile(
  blob: Blob,
  filename: string,
  title: string
): Promise<void> {
  const file = new File([blob], filename, { type: blob.type });

  // Try Web Share API with file
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title,
        files: [file],
      });
      return;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      // Fall through to download
    }
  }

  // Fallback: download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
