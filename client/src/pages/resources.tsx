import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, FileText, Download, Lock, Unlock } from "lucide-react";

export default function Resources() {
  const resources = [
    {
      title: "The 5 Dysfunctions of a Team",
      type: "Video",
      duration: "12 min",
      category: "Teamwork",
      description: "A breakdown of Lencioni's model. How to identify system bugs in your team's OS.",
      locked: false
    },
    {
      title: "Radical Candor Cheat Sheet",
      type: "PDF",
      duration: "3 pages",
      category: "Communication",
      description: "Quick reference code for giving feedback that bypasses defensive firewalls.",
      locked: false
    },
    {
      title: "Meeting Audit Template",
      type: "Tool",
      duration: "Template",
      category: "Productivity",
      description: "Use this to evaluate whether your recurring meetings are actually driving value or just wasting CPU.",
      locked: false
    },
    {
      title: "Culture Map Exercise",
      type: "Workshop",
      duration: "60 min",
      category: "Strategy",
      description: "A facilitated session guide to map out your team's current vs. desired culture.",
      locked: true
    },
    {
      title: "Building Trust Remotely",
      type: "Article",
      duration: "5 min read",
      category: "Remote Work",
      description: "Key strategies for maintaining high trust when you can't see each other daily.",
      locked: true
    },
    {
      title: "Conflict Resolution Script",
      type: "Script",
      duration: "Interactive",
      category: "Conflict",
      description: "Fill-in-the-blank scripts for navigating difficult conversations with peers.",
      locked: true
    }
  ];

  return (
    <Layout>
      <div className="mb-8 border-b border-dashed pb-6">
        <h1 className="font-mono text-3xl font-bold text-primary mb-2">The Toolkit</h1>
        <p className="text-muted-foreground font-mono text-sm">Exploits, scripts, and patches for the modern workplace.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.map((resource, i) => (
          <Card key={i} className="flex flex-col border-2 border-primary shadow-none hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 group rounded-none bg-white">
            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <Badge variant="secondary" className="bg-primary text-secondary hover:bg-primary font-mono rounded-none uppercase text-[10px] tracking-wider">
                  {resource.category}
                </Badge>
                <span className="text-xs text-muted-foreground font-mono font-bold">{resource.duration}</span>
              </div>
              <CardTitle className="font-mono text-lg leading-tight group-hover:text-primary transition-colors mt-2">
                {resource.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <CardDescription className="text-sm font-sans text-foreground/80">
                {resource.description}
              </CardDescription>
            </CardContent>
            <CardFooter className="pt-0">
              <Button 
                disabled={resource.locked}
                className={
                  resource.locked 
                  ? "w-full bg-muted text-muted-foreground border border-transparent rounded-none font-mono opacity-70"
                  : "w-full bg-white border-2 border-primary hover:bg-primary hover:text-white text-primary rounded-none font-mono font-bold transition-colors"
                }
              >
                {resource.locked ? <Lock className="mr-2 h-4 w-4" /> : 
                 resource.type === "Video" ? <PlayCircle className="mr-2 h-4 w-4" /> : 
                 resource.type === "PDF" ? <Download className="mr-2 h-4 w-4" /> : 
                 <FileText className="mr-2 h-4 w-4" />}
                {resource.locked ? "Access Denied (Pro)" : `Access ${resource.type}`}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
