export function getBasePath(): string {
  return process.env.NEXT_PUBLIC_BASE_PATH || "";
}

export function withBasePath(path: string): string {
  const basePath = getBasePath();

  if (!path.startsWith("/")) {
    return `${basePath}/${path}`;
  }

  if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) {
    return path;
  }

  return `${basePath}${path}`;
}
