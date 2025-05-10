"use client"

import { useState } from "react"
import { Search, BookOpen, FileText, Users, Database, Shield, HelpCircle, ChevronRight, Tag } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

export default function KnowledgeBaseContent() {
  const [searchQuery, setSearchQuery] = useState("")

  const categories = [
    {
      id: "registration",
      name: "Registration Process",
      icon: <Users className="h-5 w-5" />,
      description: "Employee registration guides and troubleshooting",
      articleCount: 12,
    },
    {
      id: "documents",
      name: "Document Management",
      icon: <FileText className="h-5 w-5" />,
      description: "Document upload, verification, and management",
      articleCount: 8,
    },
    {
      id: "database",
      name: "Database Operations",
      icon: <Database className="h-5 w-5" />,
      description: "Database maintenance and troubleshooting",
      articleCount: 10,
    },
    {
      id: "security",
      name: "Security & Access",
      icon: <Shield className="h-5 w-5" />,
      description: "Security protocols and access management",
      articleCount: 7,
    },
    {
      id: "general",
      name: "General FAQs",
      icon: <HelpCircle className="h-5 w-5" />,
      description: "Common questions and general information",
      articleCount: 15,
    },
  ]

  const featuredArticles = [
    {
      id: 1,
      title: "How to Verify Employee Documents",
      category: "Document Management",
      views: 1245,
      lastUpdated: "2023-09-15",
      tags: ["verification", "documents", "approval"],
    },
    {
      id: 2,
      title: "Troubleshooting Registration Issues",
      category: "Registration Process",
      views: 987,
      lastUpdated: "2023-10-02",
      tags: ["registration", "troubleshooting"],
    },
    {
      id: 3,
      title: "Database Backup and Recovery",
      category: "Database Operations",
      views: 756,
      lastUpdated: "2023-09-28",
      tags: ["database", "backup", "recovery"],
    },
    {
      id: 4,
      title: "Managing User Permissions",
      category: "Security & Access",
      views: 632,
      lastUpdated: "2023-10-05",
      tags: ["security", "permissions", "access"],
    },
  ]

  const recentArticles = [
    {
      id: 5,
      title: "New Employee Onboarding Process",
      category: "Registration Process",
      views: 423,
      lastUpdated: "2023-10-10",
      tags: ["onboarding", "registration"],
    },
    {
      id: 6,
      title: "Handling Document Rejection Appeals",
      category: "Document Management",
      views: 318,
      lastUpdated: "2023-10-08",
      tags: ["documents", "appeals", "rejection"],
    },
    {
      id: 7,
      title: "Implementing Two-Factor Authentication",
      category: "Security & Access",
      views: 289,
      lastUpdated: "2023-10-07",
      tags: ["security", "2FA", "authentication"],
    },
    {
      id: 8,
      title: "Optimizing Database Queries",
      category: "Database Operations",
      views: 201,
      lastUpdated: "2023-10-06",
      tags: ["database", "performance", "optimization"],
    },
  ]

  return (
    <div className="container mx-auto py-6 space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Knowledge Base</h1>
        <p className="text-muted-foreground">Find guides, tutorials, and solutions to common issues</p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search knowledge base..."
            className="pl-10 py-6 text-lg"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
            registration
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
            documents
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
            verification
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
            troubleshooting
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary">
            security
          </Badge>
        </div>
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Browse by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Card key={category.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="bg-primary/10 p-2 rounded-full">{category.icon}</div>
                <div>
                  <CardTitle>{category.name}</CardTitle>
                  <CardDescription>{category.articleCount} articles</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" className="w-full justify-between">
                  View Articles <ChevronRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Articles */}
      <div>
        <Tabs defaultValue="featured" className="w-full">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Articles</h2>
            <TabsList>
              <TabsTrigger value="featured">Featured</TabsTrigger>
              <TabsTrigger value="recent">Recently Updated</TabsTrigger>
              <TabsTrigger value="popular">Most Viewed</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="featured" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recent" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="popular" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...featuredArticles]
                .sort((a, b) => b.views - a.views)
                .map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Help Section */}
      <div className="bg-muted p-6 rounded-lg">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BookOpen className="h-10 w-10 text-primary" />
            <div>
              <h3 className="text-xl font-semibold">Can't find what you're looking for?</h3>
              <p className="text-muted-foreground">Our support team is ready to help you</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">Browse All Articles</Button>
            <Button>Contact Support</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ArticleCard({ article }) {
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardHeader>
        <CardTitle className="text-lg">{article.title}</CardTitle>
        <CardDescription className="flex justify-between">
          <span>{article.category}</span>
          <span>{article.views} views</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              <Tag className="h-3 w-3 mr-1" />
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between text-sm text-muted-foreground">
        <span>Updated: {article.lastUpdated}</span>
        <Button variant="ghost" size="sm" className="gap-1">
          Read More <ChevronRight className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}
