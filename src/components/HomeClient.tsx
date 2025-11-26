"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { fetchRepoData, fetchRepoTree, GitHubRepo, GitHubTreeItem, GitHubAPIError } from '@/lib/github-api';
import RepoVisualizer from '@/components/RepoVisualizer';
import RepoMetadataSidebar from '@/components/RepoMetadataSidebar';
import UserRepos from '@/components/UserRepos';
import { Search, Github, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

interface HomeClientProps {
  accessToken?: string;
  authButton?: React.ReactNode;
}

export default function HomeClient({ accessToken, authButton }: HomeClientProps) {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repoData, setRepoData] = useState<GitHubRepo | null>(null);
  const [treeData, setTreeData] = useState<GitHubTreeItem[] | null>(null);

  const handleVisualize = async () => {
    if (!repoUrl.trim()) {
      setError('Please enter a repository URL');
      return;
    }

    setLoading(true);
    setError(null);
    setRepoData(null);
    setTreeData(null);

    try {
      const [repo, tree] = await Promise.all([
        fetchRepoData(repoUrl, accessToken),
        fetchRepoTree(repoUrl, accessToken),
      ]);

      setRepoData(repo);
      setTreeData(tree.tree);
    } catch (err) {
      if (err instanceof GitHubAPIError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleVisualize();
    }
  };

  const loadExampleRepo = (url: string) => {
    setRepoUrl(url);
  };

  return (
    <div className="min-h-screen bg-blue-00 flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-linear-to-br from-slate-400 to-emerald-500 rounded-lg flex items-center justify-center">
                <Github className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground"><Link href="/">RepoStruct</Link></h1>
                <p className="text-xs text-muted-foreground">Visualize GitHub Repositories</p>
              </div>
            </div>
            <div>
              {authButton}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="max-w-3xl mx-auto mb-8">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold mb-2 bg-linear-to-r from-slate-500 to-emerald-600 bg-clip-text text-transparent">
                Explore Repository Structure
              </h2>
              <p className="text-muted-foreground">
                Enter any public GitHub repository URL to visualize its file structure
              </p>
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="https://github.com/owner/repo or owner/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="flex-1 h-12 text-base"
              />
              <Button 
                onClick={handleVisualize} 
                disabled={loading}
                className="h-12 px-6"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Visualize
                  </>
                )}
              </Button>
            </div>

            {/* Example Repos */}
            <div className="flex flex-wrap gap-2 justify-center">
              <span className="text-sm text-muted-foreground">Try:</span>
              {['vercel/next.js', 'facebook/react', 'microsoft/vscode'].map((repo) => (
                <button
                  key={repo}
                  onClick={() => loadExampleRepo(repo)}
                  disabled={loading}
                  className="text-sm text-emerald-600 hover:text-emerald-700 hover:underline disabled:opacity-50"
                >
                  {repo}
                </button>
              ))}
            </div>

            {/* User Repos */}
            {accessToken && (
              <div className="mt-8">
                <UserRepos accessToken={accessToken} onSelectRepo={loadExampleRepo} />
              </div>
            )}
          </motion.div>

          {/* Error Alert */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4"
              >
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Visualizer Section */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center h-[600px]"
          >
            <div className="text-center space-y-4">
              <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mx-auto" />
              <div>
                <p className="text-lg font-medium text-foreground">Fetching repository data...</p>
                <p className="text-sm text-muted-foreground">This may take a few moments</p>
              </div>
            </div>
          </motion.div>
        )}

        {!loading && repoData && treeData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 h-[calc(100vh-300px)]"
          >
            {/* Visualizer */}
            <div className="min-h-[600px] lg:min-h-0">
              <RepoVisualizer treeItems={treeData} repoData={repoData} accessToken={accessToken} />
            </div>

            {/* Sidebar */}
            <div className="lg:h-full">
              <RepoMetadataSidebar 
                repo={repoData} 
                fileCount={treeData.filter(item => item.type === 'blob').length} 
              />
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!loading && !repoData && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center h-[600px]"
 >
            <div className="text-center space-y-4 max-w-md">
              <div className="w-20 h-20 bg-linear-to-br from-slate-400/20 to-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto">
                <Github className="w-10 h-10 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  No Repository Loaded
                </h3>
                <p className="text-muted-foreground">
                  Enter a GitHub repository URL above to visualize its structure
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
