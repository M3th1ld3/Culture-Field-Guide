import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, FileText, Download } from "lucide-react";

export default function Resources() {
  const resources = [
    {
      title: "The 5 Dysfunctions of a Team",
      type: "Video",
      duration: "12 min",
      category: "Teamwork",
      description: "A breakdown of Lencioni's model and how to apply it in modern hybrid workplaces."
    },
    {
      title: "Radical Candor Cheat Sheet",
      type: "PDF",
      duration: "3 pages",
      category: "Communication",
      description: "Quick reference guide for giving feedback that is kind but direct."
    },
    {
      title: "Meeting Audit Template",
      type: "Tool",
      duration: "Template",
      category: "Productivity",
      description: "Use this to evaluate whether your recurring meetings are actually driving value."
    },
    {
      title: "Culture Map Exercise",
      type: "Workshop",
      duration: "60 min",
      category: "Strategy",
      description: "A facilitated session guide to map out your team's current vs. desired culture."
    },
    {
      title: "Building Trust Remotely",
      type: "Article",
      duration: "5 min read",
      category: "Remote Work",
      description: "Key strategies for maintaining high trust when you can't see each other daily."
    },
    {
      title: "Conflict Resolution Script",
      type: "Script",
      duration: "Interactive",
      category: "Conflict",
      description: "Fill-in-the-blank scripts for navigating difficult conversations with peers."
    }
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary mb-2">Culture Hacks & Resources</h1>
        <p className="text-muted-foreground">Curated tools from Jamie Notter to help you navigate complex workplace dynamics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.map((resource, i) => (
          <Card key={i} className="flex flex-col border-none shadow-md hover:shadow-xl transition-all duration-300 group">
            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <Badge variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20">
                  {resource.category}
                </Badge>
                <span className="text-xs text-muted-foreground font-medium">{resource.duration}</span>
              </div>
              <CardTitle className="font-serif text-xl leading-tight group-hover:text-primary/80 transition-colors">
                {resource.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <CardDescription className="text-base">
                {resource.description}
              </CardDescription>
            </CardContent>
            <CardFooter className="pt-0">
              <Button className="w-full bg-white border border-input hover:bg-muted text-primary shadow-sm group-hover:border-secondary/50 transition-colors">
                {resource.type === "Video" ? <PlayCircle className="mr-2 h-4 w-4" /> : 
                 resource.type === "PDF" ? <Download className="mr-2 h-4 w-4" /> : 
                 <FileText className="mr-2 h-4 w-4" />}
                Access {resource.type}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
