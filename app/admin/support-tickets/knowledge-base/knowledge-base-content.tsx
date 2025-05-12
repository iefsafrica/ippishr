"use client"

import { useState } from "react"
import { Search, Plus, FileText, Folder, ChevronRight, MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock data for categories
const mockCategories = [
  {
    id: 1,
    name: "Getting Started",
    description: "Basic guides for new users",
    articleCount: 5,
    icon: "Folder",
  },
  {
    id: 2,
    name: "Account Management",
    description: "User account settings and security",
    articleCount: 8,
    icon: "Folder",
  },
  {
    id: 3,
    name: "Employee Registration",
    description: "How to register new employees",
    articleCount: 6,
    icon: "Folder",
  },
  {
    id: 4,
    name: "Document Verification",
    description: "Document upload and verification process",
    articleCount: 7,
    icon: "Folder",
  },
  {
    id: 5,
    name: "Troubleshooting",
    description: "Common issues and solutions",
    articleCount: 12,
    icon: "Folder",
  },
  {
    id: 6,
    name: "System Administration",
    description: "Admin-only guides and procedures",
    articleCount: 9,
    icon: "Folder",
  },
]

// Mock data for articles
const mockArticles = [
  {
    id: 101,
    title: "How to Reset Your Password",
    category: "Account Management",
    categoryId: 2,
    excerpt: "Step-by-step guide to reset your password if you forgot it or need to change it for security reasons.",
    views: 1245,
    helpful: 89,
    lastUpdated: "2023-04-15T10:30:00",
    author: "Admin Team",
  },
  {
    id: 102,
    title: "Employee Registration Process Overview",
    category: "Employee Registration",
    categoryId: 3,
    excerpt: "Complete overview of the employee registration process from start to finish.",
    views: 987,
    helpful: 76,
    lastUpdated: "2023-04-20T14:45:00",
    author: "HR Department",
  },
  {
    id: 103,
    title: "Document Upload Guidelines",
    category: "Document Verification",
    categoryId: 4,
    excerpt: "Learn about the acceptable document formats, size limits, and verification process.",
    views: 1532,
    helpful: 124,
    lastUpdated: "2023-05-02T09:15:00",
    author: "Verification Team",
  },
  {
    id: 104,
    title: "Common Login Issues",
    category: "Troubleshooting",
    categoryId: 5,
    excerpt: "Solutions for the most common login problems users encounter.",
    views: 2341,
    helpful: 198,
    lastUpdated: "2023-05-05T16:20:00",
    author: "Support Team",
  },
  {
    id: 105,
    title: "System Requirements",
    category: "Getting Started",
    categoryId: 1,
    excerpt: "Minimum system requirements and browser compatibility information.",
    views: 876,
    helpful: 67,
    lastUpdated: "2023-03-28T11:10:00",
    author: "IT Department",
  },
  {
    id: 106,
    title: "Backup and Restore Procedures",
    category: "System Administration",
    categoryId: 6,
    excerpt: "How to backup and restore system data for administrators.",
    views: 543,
    helpful: 45,
    lastUpdated: "2023-04-10T13:25:00",
    author: "Admin Team",
  },
]

export default function KnowledgeBaseContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("categories")
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [isAddArticleDialogOpen, setIsAddArticleDialogOpen] = useState(false)
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false)

  // Filter articles based on search term and selected category
  const filteredArticles = mockArticles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.category.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = selectedCategory === null || article.categoryId === selectedCategory

    return matchesSearch && matchesCategory
  })

  // Filter categories based on search term
  const filteredCategories = mockCategories.filter((category) => {
    return (
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date)
  }

  const handleCategoryClick = (categoryId: number) => {
    setSelectedCategory(categoryId)
    setActiveTab("articles")
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Knowledge Base</h1>
        <div className="flex gap-2">
          <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" /> Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create New Category</DialogTitle>
                <DialogDescription>Add a new category to organize knowledge base articles.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input id="categoryName" placeholder="Enter category name" />
                </div>
                <div>
                  <Label htmlFor="categoryDescription">Description</Label>
                  <Textarea id="categoryDescription" placeholder="Enter category description" rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddCategoryDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsAddCategoryDialogOpen(false)}>Create Category</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddArticleDialogOpen} onOpenChange={setIsAddArticleDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Add Article
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px]">
              <DialogHeader>
                <DialogTitle>Create New Knowledge Base Article</DialogTitle>
                <DialogDescription>
                  Add a new article to help users find solutions to common problems.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="articleTitle">Article Title</Label>
                  <Input id="articleTitle" placeholder="Enter article title" />
                </div>
                <div>
                  <Label htmlFor="articleCategory">Category</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="articleExcerpt">Short Description</Label>
                  <Textarea id="articleExcerpt" placeholder="Enter a brief description" rows={2} />
                </div>
                <div>
                  <Label htmlFor="articleContent">Content</Label>
                  <Textarea id="articleContent" placeholder="Enter article content" rows={10} />
                </div>
                <div>
                  <Label htmlFor="articleTags">Tags (comma separated)</Label>
                  <Input id="articleTags" placeholder="e.g., password, reset, account" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddArticleDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsAddArticleDialogOpen(false)}>Create Article</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Tabs */}
      <div className="space-y-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Search knowledge base..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Tabs defaultValue="categories" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full md:w-[400px] grid-cols-2">
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="articles">Articles</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Categories View */}
      <TabsContent value="categories" className="mt-0">
        {selectedCategory !== null && (
          <div className="mb-4">
            <Button variant="outline" onClick={() => setSelectedCategory(null)}>
              Back to All Categories
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">No categories found matching your search</div>
          ) : (
            filteredCategories.map((category) => (
              <Card
                key={category.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleCategoryClick(category.id)}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      <Folder className="h-5 w-5 mr-2 text-blue-500" />
                      <CardTitle>{category.name}</CardTitle>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" /> Edit Category
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Category
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardFooter className="flex justify-between">
                  <div className="text-sm text-gray-500">{category.articleCount} articles</div>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </TabsContent>

      {/* Articles View */}
      <TabsContent value="articles" className="mt-0">
        {selectedCategory !== null && (
          <div className="mb-4">
            <Button variant="outline" onClick={() => setSelectedCategory(null)}>
              Back to All Categories
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredArticles.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500">No articles found matching your search</div>
          ) : (
            filteredArticles.map((article) => (
              <Card key={article.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center">
                        <FileText className="h-5 w-5 mr-2 text-blue-500" />
                        {article.title}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        <Badge variant="outline" className="mr-2">
                          {article.category}
                        </Badge>
                        <span className="text-xs text-gray-500">Updated {formatDate(article.lastUpdated)}</span>
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" /> View Article
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" /> Edit Article
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Article
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700">{article.excerpt}</p>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <div className="text-sm text-gray-500">
                    <span className="mr-4">{article.views} views</span>
                    <span>{article.helpful} found helpful</span>
                  </div>
                  <Button variant="ghost" size="sm">
                    Read More <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </TabsContent>
    </div>
  )
}
