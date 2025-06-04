// src/app/projects/page.jsx
"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  CalendarIcon,
  Download,
  FileText,
  Printer,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  File,
  ListChecks,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";


const clients = [
  { id: 1, name: "Federal Government" },
  { id: 2, name: "Ministry of Finance" },
  { id: 3, name: "Ministry of Education" },
  { id: 4, name: "Civil Service Commission" },
  { id: 5, name: "Ministry of Health" },
];

const projectManagers = [
  { id: 1, name: "John Doe", email: "john@ippis.com" },
  { id: 2, name: "Jane Smith", email: "jane@ippis.com" },
  { id: 3, name: "Robert Johnson", email: "robert@ippis.com" },
];

const teamMembers = [
  { id: 1, name: "Adebayo Olamide", role: "Developer" },
  { id: 2, name: "Chioma Eze", role: "Designer" },
  { id: 3, name: "Emeka Okafor", role: "QA Engineer" },
  { id: 4, name: "Fatima Ibrahim", role: "Project Analyst" },
  { id: 5, name: "Gabriel Okonkwo", role: "DevOps" },
  { id: 6, name: "Ngozi Adebayo", role: "Database Admin" },
  { id: 7, name: "Tunde Williams", role: "Frontend Developer" },
];

const projectsData = [
  {
    id: "PRJ-001",
    name: "IPPIS System Upgrade",
    client_id: 1,
    startDate: "2023-10-15",
    endDate: "2024-03-30",
    status: "in-progress",
    progress: 65,
    budget: 25000000,
    priority: "high",
    manager_id: 1,
    description: "Upgrade the existing IPPIS system to handle more concurrent users and integrate with new government MDAs. The upgrade will include new modules for leave management, payroll processing, and tax computation.",
    team: [1, 2, 3, 4],
  },
  {
    id: "PRJ-002",
    name: "HR Module Enhancement",
    client_id: 2,
    startDate: "2023-11-01",
    endDate: "2024-01-15",
    status: "completed",
    progress: 100,
    budget: 8500000,
    priority: "medium",
    manager_id: 2,
    description: "Enhance the HR module to include performance management, training tracking, and employee self-service portal.",
    team: [2, 5, 6],
  },
  {
    id: "PRJ-003",
    name: "Payroll Integration",
    client_id: 3,
    startDate: "2024-01-10",
    endDate: "2024-04-30",
    status: "in-progress",
    progress: 35,
    budget: 12750000,
    priority: "high",
    manager_id: 1,
    description: "Integrate payroll system with existing HR and accounting systems to streamline salary processing and tax deductions.",
    team: [3, 4, 7],
  },
  {
    id: "PRJ-004",
    name: "Mobile App Development",
    client_id: 4,
    startDate: "2024-02-01",
    endDate: "2024-07-31",
    status: "not-started",
    progress: 0,
    budget: 18300000,
    priority: "medium",
    manager_id: 3,
    description: "Develop a mobile application for employees to access payslips, submit leave requests, and update personal information.",
    team: [1, 3, 5, 7],
  },
  {
    id: "PRJ-005",
    name: "Data Migration Service",
    client_id: 5,
    startDate: "2023-09-15",
    endDate: "2023-12-31",
    status: "completed",
    progress: 100,
    budget: 6200000,
    priority: "low",
    manager_id: 2,
    description: "Migrate legacy employee data to the new IPPIS platform, ensuring data integrity and minimal downtime.",
    team: [4, 6],
  },
];

const milestonesData = [
  { id: 1, project_id: "PRJ-001", name: "Requirements Finalization", due_date: "2023-11-15", status: "completed" },
  { id: 2, project_id: "PRJ-001", name: "Core Module Development", due_date: "2024-01-31", status: "completed" },
  { id: 3, project_id: "PRJ-001", name: "Integration Testing", due_date: "2024-02-28", status: "in-progress" },
  { id: 4, project_id: "PRJ-001", name: "User Acceptance Testing", due_date: "2024-03-15", status: "pending" },
  { id: 5, project_id: "PRJ-003", name: "API Development", due_date: "2024-02-15", status: "completed" },
  { id: 6, project_id: "PRJ-003", name: "Data Mapping", due_date: "2024-03-10", status: "in-progress" },
];

const tasksData = [
  { id: 1, project_id: "PRJ-001", milestone_id: 1, title: "Gather stakeholder requirements", assigned_to: 4, status: "completed", priority: "high" },
  { id: 2, project_id: "PRJ-001", milestone_id: 2, title: "Develop payroll processing module", assigned_to: 1, status: "completed", priority: "high" },
  { id: 3, project_id: "PRJ-001", milestone_id: 2, title: "Implement tax computation logic", assigned_to: 1, status: "in-progress", priority: "high" },
  { id: 4, project_id: "PRJ-001", milestone_id: 3, title: "Test integration with HR module", assigned_to: 3, status: "not-started", priority: "medium" },
  { id: 5, project_id: "PRJ-003", milestone_id: 5, title: "Design API endpoints", assigned_to: 1, status: "completed", priority: "medium" },
  { id: 6, project_id: "PRJ-003", milestone_id: 6, title: "Map employee data fields", assigned_to: 4, status: "in-progress", priority: "high" },
];

export default function ProjectsContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [date, setDate] = useState(new Date());
  
 
  const [newProject, setNewProject] = useState({
    name: "",
    client_id: "",
    startDate: format(new Date(), "yyyy-MM-dd"),
    endDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd"),
    status: "not-started",
    progress: 0,
    budget: "",
    priority: "medium",
    manager_id: "",
    description: "",
    team: [],
  });
  
  // Filter projects based on search term and status
  const filteredProjects = projectsData.filter((project) => {
    const client = clients.find(c => c.id === project.client_id)?.name || "";
    const matchesSearch =
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-500 hover:bg-green-600">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Completed
          </Badge>
        )
      case "in-progress":
        return (
          <Badge className="bg-blue-500 hover:bg-blue-600">
            <Clock className="w-3 h-3 mr-1" /> In Progress
          </Badge>
        )
      case "not-started":
        return (
          <Badge className="bg-amber-500 hover:bg-amber-600">
            <AlertCircle className="w-3 h-3 mr-1" /> Not Started
          </Badge>
        )
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">High</Badge>
      case "medium":
        return (
          <Badge variant="outline" className="border-amber-500 text-amber-500">
            Medium
          </Badge>
        )
      case "low":
        return (
          <Badge variant="outline" className="border-green-500 text-green-500">
            Low
          </Badge>
        )
      default:
        return <Badge variant="outline">{priority}</Badge>
    }
  }

  const handleViewProject = (project) => {
    setSelectedProject(project);
    setIsViewDialogOpen(true);
  }
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  const getClientName = (clientId) => {
    return clients.find(client => client.id === clientId)?.name || "Unknown";
  };
  
  const getManagerName = (managerId) => {
    return projectManagers.find(manager => manager.id === managerId)?.name || "Unassigned";
  };
  
  const getTeamMembers = (teamIds) => {
    return teamMembers
      .filter(member => teamIds.includes(member.id))
      .map(member => member.name);
  };
  
  const getProjectMilestones = (projectId) => {
    return milestonesData.filter(milestone => milestone.project_id === projectId);
  };
  
  const getProjectTasks = (projectId) => {
    return tasksData.filter(task => task.project_id === projectId);
  };
  
  const getAssignedToName = (memberId) => {
    return teamMembers.find(member => member.id === memberId)?.name || "Unassigned";
  };
  
  const handleAddProject = () => {
   
    alert(`Project "${newProject.name}" created successfully!`);
    setIsAddDialogOpen(false);
  
    setNewProject({
      name: "",
      client_id: "",
      startDate: format(new Date(), "yyyy-MM-dd"),
      endDate: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd"),
      status: "not-started",
      progress: 0,
      budget: "",
      priority: "medium",
      manager_id: "",
      description: "",
      team: [],
    });
  };
  
  const handleTeamChange = (memberId, checked) => {
    setNewProject(prev => {
      if (checked) {
        return { ...prev, team: [...prev.team, memberId] };
      } else {
        return { ...prev, team: prev.team.filter(id => id !== memberId) };
      }
    });
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">IPPIS Project Management</h1>
          <p className="text-muted-foreground">Manage government payroll system projects</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Add New Project
        </Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 min-w-[300px]">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search projects..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="not-started">Not Started</SelectItem>
          </SelectContent>
        </Select>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <FileText className="w-4 h-4 mr-2" /> Export to CSV
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FileText className="w-4 h-4 mr-2" /> Export to PDF
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Printer className="w-4 h-4 mr-2" /> Print
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Card className="shadow-lg">
        <CardHeader className="pb-3 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex justify-between items-center">
            <CardTitle>Government Projects</CardTitle>
            <div className="text-sm text-blue-600 font-medium">
              {filteredProjects.length} active projects
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium">Project ID</th>
                  <th className="text-left py-3 px-4 font-medium">Project Name</th>
                  <th className="text-left py-3 px-4 font-medium">Client</th>
                  <th className="text-left py-3 px-4 font-medium">Timeline</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium">Progress</th>
                  <th className="text-left py-3 px-4 font-medium">Priority</th>
                  <th className="text-left py-3 px-4 font-medium">Budget</th>
                  <th className="text-left py-3 px-4 font-medium">Team</th>
                  <th className="text-left py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="border-b hover:bg-blue-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono">{project.id}</td>
                    <td className="py-3 px-4 font-medium">{project.name}</td>
                    <td className="py-3 px-4">{getClientName(project.client_id)}</td>
                    <td className="py-3 px-4">
                      <div className="text-sm">
                        <div>Start: {project.startDate}</div>
                        <div>End: {project.endDate}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(project.status)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Progress value={project.progress} className="h-2 w-24" />
                        <span className="text-sm">{project.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">{getPriorityBadge(project.priority)}</td>
                    <td className="py-3 px-4">{formatCurrency(project.budget)}</td>
                    <td className="py-3 px-4">
                      <Button variant="ghost" size="sm" className="h-8 px-2">
                        <Users className="h-4 w-4 mr-1" /> {project.team.length}
                      </Button>
                    </td>
                    <td className="py-3 px-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewProject(project)}>
                            <FileText className="w-4 h-4 mr-2" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">No projects found matching your criteria</div>
              <Button onClick={() => { setSearchTerm(""); setStatusFilter("all"); }}>
                Reset Filters
              </Button>
            </div>
          )}

          <div className="flex justify-between items-center p-4 border-t">
            <div className="text-sm text-muted-foreground">
              Showing {filteredProjects.length} of {projectsData.length} projects
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Previous
              </Button>
              <Button variant="outline" size="sm">
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

     
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add New Project
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="details" className="mt-4">
            <TabsList className="grid grid-cols-3 mb-4">
              <TabsTrigger value="details">Project Details</TabsTrigger>
              <TabsTrigger value="team">Team & Budget</TabsTrigger>
              <TabsTrigger value="tasks">Tasks & Milestones</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name">Project Name *</Label>
                  <Input 
                    id="project-name" 
                    placeholder="Enter project name" 
                    value={newProject.name}
                    onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project-client">Client *</Label>
                  <Select 
                    value={newProject.client_id} 
                    onValueChange={(value) => setNewProject({...newProject, client_id: value})}
                  >
                    <SelectTrigger id="project-client">
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map(client => (
                        <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Start Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span>{format(new Date(newProject.startDate), "PPP")}</span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={new Date(newProject.startDate)}
                        onSelect={(date) => setNewProject({...newProject, startDate: format(date, "yyyy-MM-dd")})}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>End Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span>{format(new Date(newProject.endDate), "PPP")}</span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={new Date(newProject.endDate)}
                        onSelect={(date) => setNewProject({...newProject, endDate: format(date, "yyyy-MM-dd")})}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project-status">Status</Label>
                  <Select 
                    value={newProject.status} 
                    onValueChange={(value) => setNewProject({...newProject, status: value})}
                  >
                    <SelectTrigger id="project-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not-started">Not Started</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project-priority">Priority</Label>
                  <Select 
                    value={newProject.priority} 
                    onValueChange={(value) => setNewProject({...newProject, priority: value})}
                  >
                    <SelectTrigger id="project-priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="project-description">Description</Label>
                  <Textarea 
                    id="project-description" 
                    placeholder="Enter project description" 
                    rows={4} 
                    value={newProject.description}
                    onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="team" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="project-budget">Budget (₦) *</Label>
                  <Input 
                    id="project-budget" 
                    placeholder="Enter budget amount" 
                    type="number" 
                    value={newProject.budget}
                    onChange={(e) => setNewProject({...newProject, budget: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project-manager">Project Manager *</Label>
                  <Select 
                    value={newProject.manager_id} 
                    onValueChange={(value) => setNewProject({...newProject, manager_id: value})}
                  >
                    <SelectTrigger id="project-manager">
                      <SelectValue placeholder="Select project manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {projectManagers.map(manager => (
                        <SelectItem key={manager.id} value={manager.id}>{manager.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Team Members</Label>
                <div className="border rounded-md p-4 space-y-2">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`member-${member.id}`} 
                        checked={newProject.team.includes(member.id)}
                        onCheckedChange={(checked) => handleTeamChange(member.id, checked)}
                      />
                      <Label htmlFor={`member-${member.id}`} className="font-normal">
                        <div className="font-medium">{member.name}</div>
                        <div className="text-xs text-muted-foreground">{member.role}</div>
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-notes">Budget Notes</Label>
                <Textarea 
                  id="project-notes" 
                  placeholder="Enter budget notes or special considerations" 
                  rows={3} 
                />
              </div>
            </TabsContent>

            <TabsContent value="tasks" className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Project Milestones</Label>
                  <Button variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-1" /> Add Milestone
                  </Button>
                </div>
                <div className="border rounded-md p-4">
                  <div className="text-center text-muted-foreground py-8">No milestones added yet</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Initial Tasks</Label>
                  <Button variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-1" /> Add Task
                  </Button>
                </div>
                <div className="border rounded-md p-4">
                  <div className="text-center text-muted-foreground py-8">No tasks added yet</div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddProject}>Create Project</Button>
          </div>
        </DialogContent>
      </Dialog>

      
      {selectedProject && (
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" /> Project Details: {selectedProject.name}
              </DialogTitle>
            </DialogHeader>

            <Tabs defaultValue="overview" className="mt-4">
              <TabsList className="grid grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
                <TabsTrigger value="team">Team</TabsTrigger>
                <TabsTrigger value="files">Files</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedProject.name}</h3>
                    <p className="text-muted-foreground">Project ID: {selectedProject.id}</p>
                  </div>

                  <div className="text-right">
                    {getStatusBadge(selectedProject.status)}
                    <div className="mt-1">{getPriorityBadge(selectedProject.priority)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3 text-blue-600">Project Details</h4>
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Client:</span>
                        <span className="col-span-2 font-medium">{getClientName(selectedProject.client_id)}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Project Manager:</span>
                        <span className="col-span-2 font-medium">{getManagerName(selectedProject.manager_id)}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Start Date:</span>
                        <span className="col-span-2 font-medium">{selectedProject.startDate}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">End Date:</span>
                        <span className="col-span-2 font-medium">{selectedProject.endDate}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Budget:</span>
                        <span className="col-span-2 font-medium">{formatCurrency(selectedProject.budget)}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3 text-blue-600">Progress</h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Progress value={selectedProject.progress} className="h-3 flex-1" />
                        <span className="font-medium">{selectedProject.progress}%</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {selectedProject.progress < 100
                          ? `Project is in progress with ${selectedProject.progress}% completion`
                          : "Project has been completed"}
                      </p>
                    </div>
                    
                    <h4 className="font-medium mt-6 mb-3 text-blue-600">Milestones</h4>
                    <div className="space-y-2">
                      {getProjectMilestones(selectedProject.id).map(milestone => (
                        <div key={milestone.id} className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            milestone.status === "completed" ? "bg-green-500" :
                            milestone.status === "in-progress" ? "bg-blue-500" : "bg-gray-300"
                          }`}></div>
                          <div className="flex-1">
                            <div className="font-medium">{milestone.name}</div>
                            <div className="text-xs text-muted-foreground">Due: {milestone.due_date}</div>
                          </div>
                          <Badge variant={milestone.status === "completed" ? "default" : "secondary"}>
                            {milestone.status === "completed" ? "Completed" : milestone.status === "in-progress" ? "In Progress" : "Pending"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3 text-blue-600">Description</h4>
                  <p className="text-muted-foreground">
                    {selectedProject.description}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-3 text-blue-600">Recent Activities</h4>
                  <div className="space-y-3">
                    <div className="border-l-2 border-blue-500 pl-4 py-1">
                      <p className="font-medium">Task completed: Database migration</p>
                      <p className="text-sm text-muted-foreground">Yesterday at 14:30 by Adebayo Olamide</p>
                    </div>
                    <div className="border-l-2 border-green-500 pl-4 py-1">
                      <p className="font-medium">Milestone reached: Phase 1 completion</p>
                      <p className="text-sm text-muted-foreground">3 days ago by Project Manager</p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="tasks" className="mt-4">
                <h4 className="font-medium mb-3 text-blue-600">Project Tasks</h4>
                <div className="space-y-3">
                  {getProjectTasks(selectedProject.id).map(task => (
                    <Card key={task.id} className="p-3">
                      <div className="flex items-start gap-3">
                        <Checkbox 
                          checked={task.status === "completed"} 
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="font-medium">{task.title}</div>
                          <div className="text-sm text-muted-foreground">
                            Assigned to: {getAssignedToName(task.assigned_to)}
                          </div>
                          {task.milestone_id && (
                            <div className="mt-1">
                              <Badge variant="outline">
                                {milestonesData.find(m => m.id === task.milestone_id)?.name}
                              </Badge>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col items-end">
                          <Badge variant={
                            task.priority === "high" ? "destructive" : 
                            task.priority === "medium" ? "outline" : "secondary"
                          }>
                            {task.priority}
                          </Badge>
                          <div className="text-xs mt-2 text-muted-foreground">
                            Due: {task.due_date || "No due date"}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                  
                  {getProjectTasks(selectedProject.id).length === 0 && (
                    <div className="text-center py-6 text-muted-foreground">
                      No tasks created for this project
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="team" className="mt-4">
                <h4 className="font-medium mb-3 text-blue-600">Project Team</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <User className="w-5 h-5 text-blue-500" />
                      <h5 className="font-medium">Project Manager</h5>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                      <div>
                        <div className="font-medium">{getManagerName(selectedProject.manager_id)}</div>
                        <div className="text-sm text-muted-foreground">Project Lead</div>
                      </div>
                    </div>
                  </Card>
                  
                  <Card className="p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <Users className="w-5 h-5 text-blue-500" />
                      <h5 className="font-medium">Team Members ({selectedProject.team.length})</h5>
                    </div>
                    <div className="space-y-3">
                      {teamMembers
                        .filter(member => selectedProject.team.includes(member.id))
                        .map(member => (
                          <div key={member.id} className="flex items-center gap-3">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                            <div>
                              <div className="font-medium">{member.name}</div>
                              <div className="text-sm text-muted-foreground">{member.role}</div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="files" className="mt-4">
                <h4 className="font-medium mb-3 text-blue-600">Project Files</h4>
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-center flex-col py-8">
                    <File className="w-12 h-12 text-gray-400 mb-3" />
                    <p className="text-muted-foreground">No files uploaded yet</p>
                    <Button variant="outline" className="mt-3">
                      <Plus className="w-4 h-4 mr-2" /> Upload File
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                Close
              </Button>
              <Button variant="outline">
                <Printer className="w-4 h-4 mr-2" /> Print Details
              </Button>
              <Button>
                <Edit className="w-4 h-4 mr-2" /> Edit Project
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
      
    
      <div className="mt-10 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-500" />
          Database Schema Visualization
        </h2>
        <p className="text-muted-foreground mb-4">
          This dashboard connects to the following database structure designed for government payroll projects:
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-3 text-blue-600">Core Tables</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-mono">projects</div>
                <span>Stores all project details</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-mono">clients</div>
                <span>Government agencies as clients</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-mono">project_managers</div>
                <span>Project leads and managers</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-mono">team_members</div>
                <span>All team members working on projects</span>
              </li>
            </ul>
          </div>
          
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-3 text-blue-600">Relationship Tables</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-mono">project_team</div>
                <span>Links projects to team members</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-mono">milestones</div>
                <span>Project milestones with due dates</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-mono">tasks</div>
                <span>Individual tasks within projects</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-mono">project_notes</div>
                <span>Notes and comments on projects</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-medium mb-2">Key Relationships</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>Each project belongs to one <span className="font-mono">client</span></li>
            <li>Each project has one <span className="font-mono">project_manager</span></li>
            <li>Projects have many <span className="font-mono">team_members</span> through <span className="font-mono">project_team</span></li>
            <li>Projects have many <span className="font-mono">milestones</span></li>
            <li>Milestones have many <span className="font-mono">tasks</span></li>
          </ul>
        </div>
      </div>
    </div>
  )
}
