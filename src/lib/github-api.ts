export interface GitHubRepo {
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  updated_at: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  private: boolean;
  html_url: string;
}

export interface GitHubTreeItem {
  path: string;
  mode: string;
  type: 'blob' | 'tree';
  sha: string;
  size?: number;
  url: string;
}

export interface GitHubTree {
  sha: string;
  url: string;
  tree: GitHubTreeItem[];
  truncated: boolean;
}

export class GitHubAPIError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'GitHubAPIError';
  }
}

function parseRepoUrl(url: string): { owner: string; repo: string } | null {
  // Handle various GitHub URL formats
  const patterns = [
    /github\.com\/([^\/]+)\/([^\/]+?)(\.git)?$/,
    /^([^\/]+)\/([^\/]+)$/,
  ];

  for (const pattern of patterns) {
    const match = url.trim().match(pattern);
    if (match) {
      return { owner: match[1], repo: match[2].replace('.git', '') };
    }
  }

  return null;
}

export async function fetchRepoData(repoUrl: string, token?: string): Promise<GitHubRepo> {
  const parsed = parseRepoUrl(repoUrl);
  
  if (!parsed) {
    throw new GitHubAPIError('Invalid GitHub repository URL format');
  }

  const { owner, repo } = parsed;
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new GitHubAPIError('Repository not found. It may be private or does not exist.', 404);
      } else if (response.status === 403) {
        throw new GitHubAPIError('API rate limit exceeded. Please try again later.', 403);
      } else {
        throw new GitHubAPIError(`Failed to fetch repository: ${response.statusText}`, response.status);
      }
    }

    const data = await response.json();
    return data as GitHubRepo;
  } catch (error) {
    if (error instanceof GitHubAPIError) {
      throw error;
    }
    throw new GitHubAPIError('Network error: Unable to fetch repository data');
  }
}

export async function fetchRepoTree(repoUrl: string, token?: string): Promise<GitHubTree> {
  const parsed = parseRepoUrl(repoUrl);
  
  if (!parsed) {
    throw new GitHubAPIError('Invalid GitHub repository URL format');
  }

  const { owner, repo } = parsed;

  // First, get the default branch
  const repoData = await fetchRepoData(repoUrl, token);
  
  // Fetch the tree recursively
  const treeUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;

  try {
    const response = await fetch(treeUrl, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new GitHubAPIError('Repository tree not found', 404);
      } else if (response.status === 403) {
        throw new GitHubAPIError('API rate limit exceeded', 403);
      } else if (response.status === 409) {
        throw new GitHubAPIError('Repository is empty', 409);
      } else {
        throw new GitHubAPIError(`Failed to fetch tree: ${response.statusText}`, response.status);
      }
    }

    const data = await response.json();
    return data as GitHubTree;
  } catch (error) {
    if (error instanceof GitHubAPIError) {
      throw error;
    }
    throw new GitHubAPIError('Network error: Unable to fetch repository tree');
  }
}

export async function fetchUserRepos(token: string, page: number = 1, perPage: number = 4): Promise<GitHubRepo[]> {
  const apiUrl = `https://api.github.com/user/repos?sort=updated&direction=desc&page=${page}&per_page=${perPage}`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new GitHubAPIError(`Failed to fetch user repositories: ${response.statusText}`, response.status);
    }

    const data = await response.json();
    return data as GitHubRepo[];
  } catch (error) {
    if (error instanceof GitHubAPIError) {
      throw error;
    }
    throw new GitHubAPIError('Network error: Unable to fetch user repositories');
  }
}

export async function fetchUserRepoCount(token: string): Promise<number> {
  const apiUrl = 'https://api.github.com/user';

  try {
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new GitHubAPIError(`Failed to fetch user info: ${response.statusText}`, response.status);
    }

    const data = await response.json();
    return (data.public_repos || 0) + (data.total_private_repos || 0);
  } catch (error) {
    if (error instanceof GitHubAPIError) {
      throw error;
    }
    throw new GitHubAPIError('Network error: Unable to fetch user info');
  }
}

export async function downloadFile(
  owner: string,
  repo: string,
  path: string,
  token?: string
): Promise<Blob> {
  // Use GitHub API contents endpoint for better auth support
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/vnd.github.v3.raw',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      throw new GitHubAPIError(`Failed to download file: ${response.statusText}`, response.status);
    }

    return await response.blob();
  } catch (error) {
    if (error instanceof GitHubAPIError) {
      throw error;
    }
    throw new GitHubAPIError('Network error: Unable to download file');
  }
}

export async function downloadFolderAsZip(
  owner: string,
  repo: string,
  folderPath: string,
  tree: GitHubTreeItem[],
  token?: string
): Promise<Blob> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();

  // Filter tree items that are within the folder path
  const folderItems = tree.filter(item => 
    item.path.startsWith(folderPath + '/') && item.type === 'blob'
  );

  // Download all files in parallel
  const downloadPromises = folderItems.map(async (item) => {
    try {
      const blob = await downloadFile(owner, repo, item.path, token);
      const relativePath = item.path.substring(folderPath.length + 1);
      zip.file(relativePath, blob);
    } catch (error) {
      console.error(`Failed to download ${item.path}:`, error);
    }
  });

  await Promise.all(downloadPromises);

  return await zip.generateAsync({ type: 'blob' });
}
