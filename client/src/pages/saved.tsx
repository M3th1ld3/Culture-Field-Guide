import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bookmark, Eye, Lightbulb, Brain, HelpCircle, Zap, Loader2, Trash2, BookOpen, ArrowRight, BookmarkPlus, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";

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
}

const categoryConfig: Record<ContentCategory, { label: string; icon: typeof Eye; color: string }> = {
  pattern_spotting: { label: "Pattern Spotting", icon: Eye, color: "bg-purple-100 text-purple-700 border-purple-200" },
  experimentation_prompt: { label: "Experiments", icon: Lightbulb, color: "bg-amber-100 text-amber-700 border-amber-200" },
  mindset_shift: { label: "Mindset Shifts", icon: Brain, color: "bg-blue-100 text-blue-700 border-blue-200" },
  reflection_question: { label: "Reflection", icon: HelpCircle, color: "bg-green-100 text-green-700 border-green-200" },
  micro_strategy: { label: "Micro-Strategies", icon: Zap, color: "bg-rose-100 text-rose-700 border-rose-200" },
};

export default function Saved() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["/api/saved-content"],
    queryFn: async () => {
      const res = await fetch("/api/saved-content", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch saved content");
      return res.json();
    },
  });

  const { data: suggestedData } = useQuery({
    queryKey: ["/api/content/popular"],
    queryFn: async () => {
      const res = await fetch("/api/content/popular", { credentials: "include" });
      if (!res.ok) return { data: [] };
      return res.json();
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: async (contentId: number) => {
      await apiRequest("DELETE", `/api/content/${contentId}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-content"] });
    },
  });

  const savedItems: ContentItem[] = data?.data || [];
  const suggestedItems: ContentItem[] = suggestedData?.data?.slice(0, 4) || [];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bookmark className="h-8 w-8 text-primary" />
            <h1 className="font-mono text-3xl font-bold text-primary" data-testid="text-saved-title">Saved Items</h1>
          </div>
          <p className="text-muted-foreground">
            Your bookmarked prompts, patterns, and strategies for quick reference.
          </p>
        </div>

        {/* How to bookmark instruction */}
        <div className="bg-muted/30 border border-dashed border-primary/30 p-4 mb-8">
          <div className="flex items-start gap-3">
            <BookmarkPlus className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-mono font-bold text-sm text-primary mb-1">How to Save Items</h3>
              <p className="text-sm text-muted-foreground">
                Browse the <Link href="/library" className="text-primary underline underline-offset-2">Content Library</Link> and click the bookmark icon on any pattern, experiment, or strategy you want to save for later. Your bookmarks will appear here for easy access.
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : savedItems.length === 0 ? (
          <div className="space-y-8">
            {/* Empty state */}
            <div className="text-center py-8 border-2 border-dashed border-muted-foreground/20">
              <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
              <p className="text-muted-foreground mb-4">No saved items yet. Start building your personal toolkit!</p>
              <Link href="/library">
                <Button variant="outline" className="rounded-none" data-testid="button-browse-library">
                  Browse the Library
                </Button>
              </Link>
            </div>

            {/* Suggested content */}
            {suggestedItems.length > 0 && (
              <div className="bg-secondary/10 border-2 border-secondary p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h2 className="font-mono font-bold text-primary uppercase text-sm">Popular with Other Users</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Not sure where to start? These items are frequently saved by culture change practitioners:
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  {suggestedItems.map((item) => {
                    const config = categoryConfig[item.category as ContentCategory];
                    if (!config) return null;
                    const Icon = config.icon;
                    
                    return (
                      <Link key={item.id} href="/library">
                        <Card className="border border-primary/30 hover:border-primary transition-all cursor-pointer bg-white h-full">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-2 mb-2">
                              <div className={`p-1.5 rounded-sm ${config.color}`}>
                                <Icon className="h-3 w-3" />
                              </div>
                              <h3 className="font-mono font-bold text-sm text-primary line-clamp-2">{item.title}</h3>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2">{item.content}</p>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
                <div className="mt-4 text-right">
                  <Link href="/library">
                    <Button variant="ghost" size="sm" className="font-mono text-xs" data-testid="link-explore-library">
                      Explore full library <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {savedItems.map((item) => (
              <SavedCard 
                key={item.id} 
                item={item} 
                onUnsave={() => unsaveMutation.mutate(item.id)}
                isRemoving={unsaveMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function SavedCard({ item, onUnsave, isRemoving }: { item: ContentItem; onUnsave: () => void; isRemoving: boolean }) {
  const config = categoryConfig[item.category as ContentCategory];
  if (!config) return null;
  const Icon = config.icon;

  return (
    <Card 
      className="border-l-4 border-l-primary rounded-none shadow-sm"
      data-testid={`saved-card-${item.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-sm ${config.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="font-mono text-lg leading-tight">{item.title}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="rounded-none text-[10px] font-mono">
                  {config.label}
                </Badge>
                {item.source && (
                  <span className="text-[10px] text-muted-foreground">via {item.source}</span>
                )}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onUnsave}
            disabled={isRemoving}
            className="text-muted-foreground hover:text-destructive"
            data-testid={`button-unsave-${item.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm leading-relaxed">{item.content}</p>
        
        {item.example && (
          <div className="mt-4 p-4 bg-muted/50 border border-dashed border-primary/20">
            <p className="text-xs font-mono uppercase text-muted-foreground mb-2">
              {item.category === "pattern_spotting" ? "Look For This" : 
               (item.category === "mindset_shift" || item.category === "reflection_question") ? "Think About This" : "Try This"}
            </p>
            <p className="text-sm italic text-foreground/80">{item.example}</p>
          </div>
        )}

        {item.upsellLink && (
          <Link href={item.upsellLink}>
            <div className="mt-4 p-3 bg-secondary/20 border border-secondary flex items-center justify-between group hover:bg-secondary/30 transition-colors">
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
      </CardContent>
    </Card>
  );
}
