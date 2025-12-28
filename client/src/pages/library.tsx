import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Eye, Lightbulb, Brain, HelpCircle, Zap, Loader2, Bookmark, BookmarkCheck, ArrowRight, BookOpen, Flame, Share2, Copy, Twitter, Linkedin, Mail } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link, useSearch } from "wouter";
import { useToast } from "@/hooks/use-toast";

type ContentCategory = "pattern_spotting" | "experimentation_prompt" | "mindset_shift" | "reflection_question" | "micro_strategy";

interface ContentItem {
  id: number;
  category: string;
  title: string;
  content: string;
  example: string | null;
  source: string | null;
  tags: string[] | null;
  tier: string;
  upsellLink: string | null;
  upsellText: string | null;
  viewCount: number | null;
  saveCount: number | null;
}

const categoryConfig: Record<ContentCategory, { label: string; icon: typeof Eye; color: string }> = {
  pattern_spotting: { label: "Pattern Spotting", icon: Eye, color: "bg-purple-100 text-purple-700 border-purple-200" },
  experimentation_prompt: { label: "Experiments", icon: Lightbulb, color: "bg-amber-100 text-amber-700 border-amber-200" },
  mindset_shift: { label: "Mindset Shifts", icon: Brain, color: "bg-blue-100 text-blue-700 border-blue-200" },
  reflection_question: { label: "Reflection", icon: HelpCircle, color: "bg-green-100 text-green-700 border-green-200" },
  micro_strategy: { label: "Micro-Strategies", icon: Zap, color: "bg-rose-100 text-rose-700 border-rose-200" },
};

export default function Library() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const searchParams = useSearch();

  // Check for item ID in URL and auto-expand
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const itemId = params.get('item');
    if (itemId) {
      const id = parseInt(itemId);
      if (!isNaN(id)) {
        setExpandedId(id);
        // Scroll to the item after a short delay
        setTimeout(() => {
          const element = document.getElementById(`content-item-${id}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 300);
      }
    }
  }, [searchParams]);

  // Fetch saved content IDs
  const { data: savedData } = useQuery({
    queryKey: ["/api/saved-content"],
    queryFn: async () => {
      const res = await fetch("/api/saved-content", { credentials: "include" });
      if (!res.ok) return { data: [] };
      return res.json();
    },
  });

  useEffect(() => {
    if (savedData?.data) {
      setSavedIds(new Set(savedData.data.map((item: ContentItem) => item.id)));
    }
  }, [savedData]);

  const saveMutation = useMutation({
    mutationFn: async (contentId: number) => {
      await apiRequest("POST", `/api/content/${contentId}/save`);
    },
    onSuccess: (_, contentId) => {
      setSavedIds(prev => new Set(Array.from(prev).concat(contentId)));
      queryClient.invalidateQueries({ queryKey: ["/api/saved-content"] });
      toast({ title: "Saved!", description: "Added to your bookmarks" });
    },
    onError: (error: any) => {
      const isAuthError = error?.message?.includes('401') || error?.message?.includes('Unauthorized');
      toast({ 
        title: isAuthError ? "Login required" : "Error", 
        description: isAuthError ? "Please log in to save content." : "Failed to save.",
        variant: "destructive"
      });
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: async (contentId: number) => {
      await apiRequest("DELETE", `/api/content/${contentId}/save`);
    },
    onSuccess: (_, contentId) => {
      setSavedIds(prev => {
        const next = new Set(prev);
        next.delete(contentId);
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-content"] });
      toast({ title: "Removed", description: "Removed from bookmarks" });
    },
  });

  const toggleSave = (contentId: number) => {
    if (savedIds.has(contentId)) {
      unsaveMutation.mutate(contentId);
    } else {
      saveMutation.mutate(contentId);
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ["/api/content", activeCategory !== "all" ? `?category=${activeCategory}` : "", searchQuery ? `?search=${searchQuery}` : ""].filter(Boolean),
    queryFn: async ({ queryKey }) => {
      const params = new URLSearchParams();
      if (searchQuery) params.set("search", searchQuery);
      else if (activeCategory !== "all") params.set("category", activeCategory);
      
      const res = await fetch(`/api/content?${params}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch content");
      return res.json();
    },
  });

  const content: ContentItem[] = data?.data || [];

  const groupedContent = content.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ContentItem[]>);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-8">
          <h1 className="font-mono text-3xl font-bold text-primary mb-2">Content Library</h1>
          <p className="text-muted-foreground">
            Browse Jamie's frameworks, patterns, and strategies for changing workplace culture.
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search patterns, experiments, strategies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-none border-2 border-primary/20 focus:border-primary"
            data-testid="input-search-content"
          />
        </div>

        {/* Category Tabs */}
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-8">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent p-0">
            <TabsTrigger 
              value="all" 
              className="rounded-none border-2 data-[state=active]:bg-primary data-[state=active]:text-secondary data-[state=active]:border-primary"
              data-testid="tab-all"
            >
              All
            </TabsTrigger>
            {Object.entries(categoryConfig).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <TabsTrigger 
                  key={key} 
                  value={key}
                  className="rounded-none border-2 data-[state=active]:bg-primary data-[state=active]:text-secondary data-[state=active]:border-primary"
                  data-testid={`tab-${key}`}
                >
                  <Icon className="h-4 w-4 mr-1.5" />
                  {config.label}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : content.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Search className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No content found. Try a different search term or category.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {activeCategory === "all" && !searchQuery ? (
              // Grouped view - show preview of each category
              Object.entries(categoryConfig).map(([category, config]) => {
                const items = groupedContent[category] || [];
                if (items.length === 0) return null;
                const Icon = config.icon;
                const previewItems = items.slice(0, 4);
                const hasMore = items.length > 4;
                
                return (
                  <div key={category} className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Icon className="h-5 w-5 text-primary" />
                        <h2 className="font-mono text-xl font-bold text-primary">{config.label}</h2>
                        <Badge variant="secondary" className="rounded-none">{items.length}</Badge>
                      </div>
                      {hasMore && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setActiveCategory(category)}
                          className="text-xs font-mono"
                        >
                          View all {items.length} <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    <div className="space-y-3">
                      {previewItems.map((item) => (
                        <ContentCard 
                          key={item.id} 
                          item={item} 
                          expanded={expandedId === item.id}
                          onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
                          isSaved={savedIds.has(item.id)}
                          onToggleSave={() => toggleSave(item.id)}
                          onCategoryClick={setActiveCategory}
                          onTagClick={(tag) => setSearchQuery(tag)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })
            ) : (
              // Flat view
              <div className="space-y-3">
                {content.map((item) => (
                  <ContentCard 
                    key={item.id} 
                    item={item} 
                    expanded={expandedId === item.id}
                    onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
                    isSaved={savedIds.has(item.id)}
                    onToggleSave={() => toggleSave(item.id)}
                    onCategoryClick={setActiveCategory}
                    onTagClick={(tag) => setSearchQuery(tag)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

function ContentCard({ item, expanded, onToggle, isSaved, onToggleSave, onCategoryClick, onTagClick }: { 
  item: ContentItem; 
  expanded: boolean; 
  onToggle: () => void;
  isSaved: boolean;
  onToggleSave: () => void;
  onCategoryClick: (category: string) => void;
  onTagClick: (tag: string) => void;
}) {
  const config = categoryConfig[item.category as ContentCategory];
  const { toast } = useToast();
  if (!config) return null;
  const Icon = config.icon;

  const shareText = `${item.title}: ${item.content.slice(0, 100)}...`;
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/library?item=${item.id}` : '';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`${item.title}\n\n${item.content}\n\n${shareUrl}`);
    toast({ title: "Copied!", description: "Content copied to clipboard" });
  };

  const shareToTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const shareToLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const shareByEmail = () => {
    window.location.href = `mailto:?subject=${encodeURIComponent(item.title)}&body=${encodeURIComponent(`${item.content}\n\n${shareUrl}`)}`;
  };

  return (
    <Card 
      id={`content-item-${item.id}`}
      className={`border-l-4 rounded-none shadow-sm transition-all cursor-pointer hover:shadow-md ${expanded ? 'border-l-primary' : 'border-l-primary/30'}`}
      onClick={onToggle}
      data-testid={`content-card-${item.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-sm ${config.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="font-mono text-lg leading-tight">{item.title}</CardTitle>
                {(item.viewCount ?? 0) >= 5 && (
                  <span className="flex items-center gap-0.5 text-orange-500" title="Trending">
                    <Flame className="h-4 w-4" />
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge 
                  variant="outline" 
                  className="rounded-none text-[10px] font-mono cursor-pointer hover:bg-primary hover:text-secondary transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCategoryClick(item.category);
                  }}
                >
                  {config.label}
                </Badge>
                {item.source && (
                  <span className="text-[10px] text-muted-foreground">via {item.source}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => e.stopPropagation()}
                  className="text-muted-foreground hover:text-primary"
                  data-testid={`button-share-${item.id}`}
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-2" onClick={(e) => e.stopPropagation()}>
                <div className="space-y-1">
                  <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={copyToClipboard} data-testid={`button-copy-${item.id}`}>
                    <Copy className="h-4 w-4" /> Copy
                  </Button>
                  <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={shareToTwitter} data-testid={`button-twitter-${item.id}`}>
                    <Twitter className="h-4 w-4" /> Twitter
                  </Button>
                  <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={shareToLinkedIn} data-testid={`button-linkedin-${item.id}`}>
                    <Linkedin className="h-4 w-4" /> LinkedIn
                  </Button>
                  <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={shareByEmail} data-testid={`button-email-${item.id}`}>
                    <Mail className="h-4 w-4" /> Email
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave();
              }}
              className={isSaved ? "text-primary" : "text-muted-foreground hover:text-primary"}
              data-testid={`button-save-${item.id}`}
            >
              {isSaved ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm leading-relaxed">{item.content}</p>
        
        {expanded && item.example && (
          <div className="mt-4 p-4 bg-muted/50 border border-dashed border-primary/20">
            <p className="text-xs font-mono uppercase text-muted-foreground mb-2">
              {item.category === "pattern_spotting" ? "Look For This" : 
               (item.category === "mindset_shift" || item.category === "reflection_question") ? "Think About This" : "Try This"}
            </p>
            <p className="text-sm italic text-foreground/80">{item.example}</p>
          </div>
        )}
        
        {expanded && item.tags && item.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1">
            {item.tags.map((tag) => (
              <Badge 
                key={tag} 
                variant="secondary" 
                className="rounded-none text-[10px] cursor-pointer hover:bg-primary hover:text-secondary transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(tag);
                }}
                data-testid={`tag-${tag}`}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {expanded && item.upsellLink && !item.upsellLink.startsWith("/deep-dive") && (
          <Link href={item.upsellLink}>
            <div 
              className="mt-4 p-3 bg-secondary/20 border border-secondary flex items-center justify-between group hover:bg-secondary/30 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  {item.upsellText || "Go Deeper"}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-primary group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        )}
        
        {!expanded && (
          <p className="text-xs text-primary mt-3 font-mono">Click to expand</p>
        )}
      </CardContent>
    </Card>
  );
}
