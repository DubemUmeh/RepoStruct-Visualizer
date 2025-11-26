
"use client";

import React, { useEffect, useState } from 'react';
import { GitHubRepo, fetchUserRepos, fetchUserRepoCount } from '@/lib/github-api';
import { Button } from '@/components/ui/button';
import { Lock, Globe, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface UserReposProps {
  accessToken: string;
  onSelectRepo: (url: string) => void;
}

export default function UserRepos({ accessToken, onSelectRepo }: UserReposProps) {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [totalRepoCount, setTotalRepoCount] = useState<number>(0);

  const loadRepos = async (pageNum: number) => {
    setLoading(true);
    try {
      const newRepos = await fetchUserRepos(accessToken, pageNum, 3);
      if (newRepos.length < 3) {
        setHasMore(false);
      }
      setRepos((prev) => (pageNum === 1 ? newRepos : [...prev, ...newRepos]));
    } catch (error) {
      console.error('Failed to load user repos:', error);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  useEffect(() => {
    loadRepos(1);
    // Fetch total repo count
    fetchUserRepoCount(accessToken).then(count => {
      setTotalRepoCount(count);
    }).catch(err => {
      console.error('Failed to fetch total repo count:', err);
    });
  }, [accessToken]);

  const handleShowMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadRepos(nextPage);
  };

  const handleCollapse = () => {
    setIsCollapsed(true);
  };

  const handleExpand = () => {
    setIsCollapsed(false);
  };

  if (initialLoad) {
    return (
      <div className="w-full border border-border rounded-lg p-4 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-muted/50 rounded-md animate-pulse" />
        ))}
      </div>
    );
  }

  if (repos.length === 0) {
    return null;
  }

  const visibleRepos = isCollapsed ? repos.slice(0, 3) : repos;

  return (
    <div className="w-full border border-border rounded-lg p-4 bg-card/50 backdrop-blur-sm">
      <h3 className="text-sm font-medium text-muted-foreground mb-3">Your Repositories</h3>
      <div className="space-y-2">
        {visibleRepos.map((repo) => (
          <motion.div
            key={repo.full_name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="group flex items-center justify-between p-3 rounded-md border border-border hover:border-emerald-500/50 hover:bg-accent/50 transition-all cursor-pointer"
            onClick={() => onSelectRepo(repo.full_name)}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground truncate">{repo.name}</span>
                {repo.private ? (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                    <Lock className="w-3 h-3 mr-1" /> Private
                  </span>
                ) : (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
                    <Globe className="w-3 h-3 mr-1" /> Public
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {repo.description || 'No description'}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        {isCollapsed ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleExpand}
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronDown className="w-4 h-4 mr-2" />
            Show All
          </Button>
        ) : (
          <>
            {hasMore && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShowMore}
                disabled={loading}
                className="text-muted-foreground hover:text-foreground"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <ChevronDown className="w-4 h-4 mr-2" />
                )}
                Show More ({totalRepoCount - visibleRepos.length})
              </Button>
            )}
            {repos.length > 3 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCollapse}
                className="text-muted-foreground hover:text-foreground"
              >
                <ChevronUp className="w-4 h-4 mr-2" />
                Collapse
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
