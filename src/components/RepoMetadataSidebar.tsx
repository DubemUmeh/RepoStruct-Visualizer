"use client";

import React from 'react';
import { GitHubRepo } from '@/lib/github-api';
import { Star, GitFork, AlertCircle, Calendar, Code2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface RepoMetadataSidebarProps {
  repo: GitHubRepo;
  fileCount: number;
}

export default function RepoMetadataSidebar({ repo, fileCount }: RepoMetadataSidebarProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const stats = [
    { icon: Star, label: 'Stars', value: repo.stargazers_count.toLocaleString(), color: 'text-yellow-500' },
    { icon: GitFork, label: 'Forks', value: repo.forks_count.toLocaleString(), color: 'text-emerald-500' },
    { icon: AlertCircle, label: 'Issues', value: repo.open_issues_count.toLocaleString(), color: 'text-red-500' },
    { icon: Code2, label: 'Files', value: fileCount.toLocaleString(), color: 'text-green-500' },
  ];

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="w-full h-full bg-card/50 backdrop-blur-xl border border-border rounded-lg p-6 overflow-y-auto"
    >
      <div className="space-y-6">
        {/* Owner Info */}
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-border">
            <AvatarImage src={repo.owner.avatar_url} alt={repo.owner.login} />
            <AvatarFallback>{repo.owner.login[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground truncate">
              {repo.owner.login}
            </p>
            <h3 className="text-lg font-semibold text-foreground truncate">
              {repo.name}
            </h3>
          </div>
        </div>

        {/* Description */}
        {repo.description && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {repo.description}
          </p>
        )}

        <Separator />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-background/50 rounded-lg p-4 border border-border/50 hover:border-border transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-xs text-muted-foreground font-medium">
                  {stat.label}
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {stat.value}
              </p>
            </motion.div>
          ))}
        </div>

        <Separator />

        {/* Additional Info */}
        <div className="space-y-3">
          {repo.language && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Language</span>
              <Badge variant="secondary" className="font-medium">
                {repo.language}
              </Badge>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Updated</span>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <Calendar className="w-3 h-3" />
              {formatDate(repo.updated_at)}
            </div>
          </div>
        </div>

        <Separator />

        {/* Repository Link */}
        <a
          href={`https://github.com/${repo.full_name}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-2 px-4 bg-primary text-primary-foreground text-center rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          View on GitHub
        </a>
      </div>
    </motion.div>
  );
}
