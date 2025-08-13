'use client';
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface TaskCard {
  id: string;
  type: string;
  activities: string[];
  sites: string[];
  employees: string[];
  isSelected: boolean;
}

interface SiteActivityMap {
  [key: string]: string[];
}

interface Client {
  id: number;
  company_name: string;
  display_name: string;
  gst_number: string;
  state: string;
  address: string;
  alternate_address: string | null;
  is_active: number;
}

interface Project {
  id: number;
  name: string;
  client?: {
    id: number;
    company_name: string;
    display_name: string;
  };
  circle?: Array<{
    id: number;
    code: string;
    name: string;
  }>;
}

interface Circle {
  id: number;
  code: string;
  name: string;
}

interface Type {
  id: number;
  name: string;
  created_by?: {
    id: number;
    name: string;
  };
  created_at?: string;
}

interface Activity {
  id: number;
  name: string;
  is_active?: number;
  created_by?: {
    id: number;
    name: string;
  };
  created_at?: string;
}

interface Site {
  id: number;
  site_id: string;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  circle?: {
    id: number;
    code: string;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  } | null;
  created_at?: string;
}

interface Employee {
  id: number;
  code: string;
  name: string;
  email: string;
}

interface PurchaseOrder {
  id: number;
  po_number: string;
  po_date?: string;
  client_id?: number;
  project_id?: number;
  quantity?: number;
  valid_from?: string;
  valid_to?: string;
  location?: string;
  created_at?: string;
  updated_at?: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://69.62.85.16:8000';

const TypeActivityCreation: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();

  // Original states
  const [activityItems, setActivityItems] = useState<string[]>([]);
  const [activityItemsTwo] = useState<string[]>([
    'Vend 1', 'Vend 2', 'Vend 3', 'Vend 4', 'Vend 5',
    'Vend 6', 'Vend 7', 'Vend 8', 'Vend 9'
  ]);

  const [currentActivityList, setCurrentActivityList] = useState<string[]>(activityItems);
  const [selectedCriteria, setSelectedCriteria] = useState<string>('Employee');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [taskCards, setTaskCards] = useState<TaskCard[]>([]);
  const [siteActivityMap, setSiteActivityMap] = useState<SiteActivityMap>({});

  // Dropdown states
  const [activityDropdownOpen, setActivityDropdownOpen] = useState<boolean>(false);
  const [siteDropdownOpen, setSiteDropdownOpen] = useState<boolean>(false);
  const [typeActivityDropdownOpen, setTypeActivityDropdownOpen] = useState<boolean>(false);

  // Search inputs
  const [activitySearch, setActivitySearch] = useState<string>('');
  const [siteSearch, setSiteSearch] = useState<string>('');
  const [typeActivitySearch, setTypeActivitySearch] = useState<string>('');

  // New item inputs
  const [activityNewInput, setActivityNewInput] = useState<string>('');
  const [siteNewInput, setSiteNewInput] = useState<string>('');

  // Show new input wrappers
  const [showActivityNewWrapper, setShowActivityNewWrapper] = useState<boolean>(false);
  const [showSiteNewWrapper, setShowSiteNewWrapper] = useState<boolean>(false);

  // Suggestion states
  const [activitySuggestion, setActivitySuggestion] = useState<string>('');
  const [siteSuggestion, setSiteSuggestion] = useState<string>('');

  // API data states
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [types, setTypes] = useState<Type[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);

  // Form states
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedPO, setSelectedPO] = useState<string>('');
  const [selectedCircle, setSelectedCircle] = useState<string>('');
  const [selectedTypeActivity, setSelectedTypeActivity] = useState<string>('');

  // New states for Type/Activity dropdown
  const [expandedTypeId, setExpandedTypeId] = useState<number | null>(null);
  const [selectedActivities, setSelectedActivities] = useState<{ [typeId: number]: number[] }>({});

  // Loading states
  const [isLoadingClients, setIsLoadingClients] = useState<boolean>(false);
  const [isLoadingProjects, setIsLoadingProjects] = useState<boolean>(false);
  const [isLoadingCircles, setIsLoadingCircles] = useState<boolean>(false);
  const [isLoadingTypes, setIsLoadingTypes] = useState<boolean>(false);
  const [isLoadingActivities, setIsLoadingActivities] = useState<boolean>(false);
  const [isLoadingSites, setIsLoadingSites] = useState<boolean>(false);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState<boolean>(false);
  const [isLoadingPOs, setIsLoadingPOs] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Error states
  const [apiError, setApiError] = useState<string | null>(null);

  // Debugging state changes
  useEffect(() => {
    console.log('State - purchaseOrders:', purchaseOrders);
    console.log('State - types:', types);
    console.log('State - sites:', sites);
    console.log('State - activities:', activities);
    console.log('State - employees:', employees);
  }, [purchaseOrders, types, sites, activities, employees]);

  // API Helper Functions
  const getAuthHeaders = () => {
    const token = session?.accessToken;
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const token = session?.accessToken;
      if (!token) throw new Error("No access token available");

      const headers = { ...getAuthHeaders(), ...options.headers };
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  };

  // Fetch functions
  const fetchClients = async () => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingClients(true);
    setApiError(null);

    try {
      const response = await apiCall('/client/all');
      if (response.success && response.data) {
        setClients(response.data.clients || []);
      }
    } catch (error) {
      setApiError('Failed to fetch clients');
      console.error('Error fetching clients:', error);
    } finally {
      setIsLoadingClients(false);
    }
  };

  const fetchProjects = async (clientId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingProjects(true);

    try {
      const response = await apiCall(`/project/client/${clientId}`);
      if (response.success && response.data) {
        console.log('Fetched projects:', response.data);
        setProjects(response.data || []);
        setFilteredProjects(response.data || []);
      }
    } catch (error) {
      setApiError('Failed to fetch projects');
      console.error('Error fetching projects:', error);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const fetchCircles = async (projectId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingCircles(true);

    try {
      const response = await apiCall(`/project/circle/${projectId}`);
      if (response.success && response.data) {
        console.log('Fetched circles:', response.data);
        setCircles(response.data || []);
      }
    } catch (error) {
      setApiError('Failed to fetch circles');
      console.error('Error fetching circles:', error);
    } finally {
      setIsLoadingCircles(false);
    }
  };

  const fetchEmployees = async (circleCode: string) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingEmployees(true);

    try {
      const response = await apiCall(`/circle/employee?code=${circleCode}`);
      if (response.success && response.data) {
        console.log('Fetched employees:', response.data);
        const employeeData = response.data || [];
        setEmployees(employeeData);
        const employeeNames = employeeData.map((emp: Employee) =>
          `${emp.name} (${emp.code})`
        );
        setActivityItems(employeeNames);
      }
    } catch (error) {
      setApiError('Failed to fetch employees');
      console.error('Error fetching employees:', error);
      setActivityItems([
        'Emp 1', 'Emp 2', 'Emp 3', 'Emp 4', 'Emp 5',
        'Emp 6', 'Emp 7', 'Emp 8', 'Emp 9'
      ]);
    } finally {
      setIsLoadingEmployees(false);
    }
  };

  const fetchTypes = async (projectId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingTypes(true);

    try {
      const response = await apiCall(`/type/project/${projectId}`);
      if (response.success && response.data) {
        console.log('Fetched types:', response.data);
        setTypes(response.data || []);
      }
    } catch (error) {
      setApiError('Failed to fetch types');
      console.error('Error fetching types:', error);
    } finally {
      setIsLoadingTypes(false);
    }
  };

  const fetchActivities = async (projectId: number, typeId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingActivities(true);

    try {
      const response = await apiCall(`/activity/project-type?project_id=${projectId}&type_id=${typeId}`);
      if (response.success && response.data) {
        console.log('Fetched activities:', response.data);
        setActivities(response.data || []);
      }
    } catch (error) {
      setApiError('Failed to fetch activities');
      console.error('Error fetching activities:', error);
    } finally {
      setIsLoadingActivities(false);
    }
  };

  const fetchSites = async (projectId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingSites(true);

    try {
      const response = await apiCall(`/site/project/${projectId}`);
      if (response.success && response.data) {
        console.log('Fetched sites:', response.data);
        setSites(response.data || []);
      }
    } catch (error) {
      setApiError('Failed to fetch sites');
      console.error('Error fetching sites:', error);
    } finally {
      setIsLoadingSites(false);
    }
  };

  const fetchProjectDetails = async (projectId: number) => {
    if (sessionStatus !== "authenticated") return;
    setIsLoadingPOs(true);

    try {
      const response = await apiCall(`/po/rec/${projectId}`);
      if (response.success && response.data) {
        console.log('Fetched POs:', response.data);
        setPurchaseOrders(response.data || []);
      }
    } catch (error) {
      setApiError('Failed to fetch project details');
      console.error('Error fetching project details:', error);
    } finally {
      setIsLoadingPOs(false);
    }
  };

  // Handle form changes
  const handleClientChange = (clientName: string) => {
    setSelectedClient(clientName);
    setSelectedProject('');
    setSelectedPO('');
    setSelectedCircle('');
    setPurchaseOrders([]);
    setFilteredProjects([]);
    setTypes([]);
    setSites([]);
    setActivities([]);

    const client = clients.find(c => c.company_name === clientName);
    if (client) {
      fetchProjects(client.id);
    }
  };

  const handleProjectChange = (projectName: string) => {
    setSelectedProject(projectName);
    setSelectedPO('');
    setSelectedCircle('');
    setTypes([]);
    setSites([]);
    setActivities([]);

    const project = projects.find(p => p.name === projectName);
    if (project) {
      fetchProjectDetails(project.id);
      fetchCircles(project.id);
      fetchTypes(project.id);
      fetchSites(project.id);
    }
  };

  const handlePOChange = (poNumber: string) => {
    setSelectedPO(poNumber);
  };

  const handleCircleChange = (circleCode: string) => {
    setSelectedCircle(circleCode);
    fetchEmployees(circleCode);
  };

  const handleTypeActivityChange = (typeActivity: string) => {
    setSelectedTypeActivity(typeActivity);
  };

  // Type/Activity dropdown functions
  const toggleTypeActivityDropdown = () => {
    if (!selectedProject) return; // Prevent opening if no project is selected
    setTypeActivityDropdownOpen(!typeActivityDropdownOpen);
    setActivityDropdownOpen(false);
    setSiteDropdownOpen(false);
  };

  const toggleTypeExpansion = (typeId: number) => {
    setExpandedTypeId(expandedTypeId === typeId ? null : typeId);
    if (expandedTypeId !== typeId) {
      const project = projects.find(p => p.name === selectedProject);
      if (project) {
        fetchActivities(project.id, typeId);
      }
    }
  };

  const handleActivitySelection = (typeId: number, activityId: number) => {
    setSelectedActivities(prev => {
      const typeActivities = prev[typeId] || [];
      const isSelected = typeActivities.includes(activityId);

      if (isSelected) {
        return {
          ...prev,
          [typeId]: typeActivities.filter(id => id !== activityId)
        };
      } else {
        return {
          ...prev,
          [typeId]: [...typeActivities, activityId]
        };
      }
    });
  };

  const addTypeWithActivities = () => {
    if (!expandedTypeId || !selectedActivities[expandedTypeId]?.length) {
      alert('Please select a type and at least one activity');
      return;
    }

    const type = types.find(t => t.id === expandedTypeId);
    const selectedActivityIds = selectedActivities[expandedTypeId];
    const selectedActivityNames = activities
      .filter(a => selectedActivityIds.includes(a.id))
      .map(a => a.name);

    if (type) {
      const newCard: TaskCard = {
        id: `card-${type.id}-${Date.now()}`,
        type: type.name,
        activities: selectedActivityNames,
        sites: [],
        employees: [],
        isSelected: true
      };

      setTaskCards(prev => prev.map(card => ({ ...card, isSelected: false })));
      setTaskCards(prev => [...prev, newCard]);
      setSelectedType(type.name);
      setTypeActivityDropdownOpen(false);
      setExpandedTypeId(null);

      setSelectedActivities(prev => ({
        ...prev,
        [expandedTypeId]: []
      }));
    }
  };

  // Employee/Vendor functions
  const addEmployeeToCard = (employeeName: string) => {
    if (!selectedType) {
      alert('⚠ Please select a task card first.');
      return;
    }

    const selectedCard = taskCards.find(card => card.isSelected);
    if (!selectedCard) return;

    if (selectedCard.employees.includes(employeeName)) {
      alert(`⚠ Employee "${employeeName}" is already added to this card.`);
      return;
    }

    setTaskCards(prev => prev.map(card =>
      card.id === selectedCard.id
        ? { ...card, employees: [...card.employees, employeeName] }
        : card
    ));

    setActivityDropdownOpen(false);
  };

  const addSiteToCard = (siteName: string) => {
    if (!selectedType) {
      alert('⚠ Please select a task card first.');
      return;
    }

    const selectedCard = taskCards.find(card => card.isSelected);
    if (!selectedCard) return;

    if (selectedCard.sites.includes(siteName)) {
      alert(`⚠ Site "${siteName}" is already added to this card.`);
      return;
    }

    setTaskCards(prev => prev.map(card =>
      card.id === selectedCard.id
        ? { ...card, sites: [...card.sites, siteName] }
        : card
    ));

    setSiteDropdownOpen(false);
  };

  // Dropdown functions
  const toggleDropdown = (section: 'activity' | 'site') => {
    if (section === 'activity') {
      setActivityDropdownOpen(!activityDropdownOpen);
      setSiteDropdownOpen(false);
      setTypeActivityDropdownOpen(false);
    } else {
      setSiteDropdownOpen(!siteDropdownOpen);
      setActivityDropdownOpen(false);
      setTypeActivityDropdownOpen(false);
    }

    setShowActivityNewWrapper(false);
    setShowSiteNewWrapper(false);
    setActivitySuggestion('');
    setSiteSuggestion('');
  };

  // Filter and suggestion functions
  const filterList = (section: 'activity' | 'site', value: string) => {
    const items = section === 'activity' ? currentActivityList :
      sites.map(s => `${s.site_id} - ${s.name}`);

    if (section === 'activity') {
      setActivitySearch(value);
    } else {
      setSiteSearch(value);
    }

    const matchesPrefix = items.some(item => item.toLowerCase().startsWith(value.toLowerCase()));

    if (!matchesPrefix && value.trim()) {
      if (section === 'activity') {
        setActivitySuggestion(value);
        setShowActivityNewWrapper(false);
      } else {
        setSiteSuggestion(value);
        setShowSiteNewWrapper(false);
      }
    } else {
      if (section === 'activity') {
        setActivitySuggestion('');
        setShowActivityNewWrapper(false);
      } else {
        setSiteSuggestion('');
        setShowSiteNewWrapper(false);
      }
    }
  };

  const handleYes = (section: 'activity' | 'site', value: string) => {
    if (section === 'activity') {
      setActivitySuggestion('');
      setShowActivityNewWrapper(true);
      setActivityNewInput(value);
    } else {
      setSiteSuggestion('');
      setShowSiteNewWrapper(true);
      setSiteNewInput(value);
    }
  };

  const cancelAddSuggestion = (section: 'activity' | 'site') => {
    if (section === 'activity') {
      setActivitySuggestion('');
      setShowActivityNewWrapper(false);
    } else {
      setSiteSuggestion('');
      setShowSiteNewWrapper(false);
    }
  };

  const addNewItem = (section: 'activity' | 'site') => {
    const value = section === 'activity' ? activityNewInput.trim() : siteNewInput.trim();
    if (!value) return;

    if (section === 'activity') {
      if (!currentActivityList.includes(value)) {
        setCurrentActivityList([...currentActivityList, value]);
      }
      addEmployeeToCard(value);
      setActivityNewInput('');
      setShowActivityNewWrapper(false);
    } else {
      setSiteNewInput('');
      setShowSiteNewWrapper(false);
    }
  };

  // Original component functions
  useEffect(() => {
    if (selectedCriteria === 'Vendor') {
      setCurrentActivityList(activityItemsTwo);
    } else {
      setCurrentActivityList(activityItems);
    }
  }, [selectedCriteria, activityItems, activityItemsTwo]);

  const handleCriteriaChange = (criteria: string) => {
    setSelectedCriteria(criteria);
  };

  const toggleCardSelection = (cardId: string, type: string) => {
    const card = taskCards.find(c => c.id === cardId);
    const isCurrentlySelected = card?.isSelected;

    setTaskCards(prev => prev.map(card => ({
      ...card,
      isSelected: card.id === cardId ? !isCurrentlySelected : false
    })));

    setSelectedType(isCurrentlySelected ? null : type);
  };

  const removeCard = (cardId: string) => {
    setTaskCards(prev => prev.filter(card => card.id !== cardId));
    const cardToRemove = taskCards.find(card => card.id === cardId);
    if (cardToRemove && selectedType === cardToRemove.type) {
      setSelectedType(null);
    }
  };

  const removeSiteFromCard = (cardId: string, siteToRemove: string) => {
    setTaskCards(prev => prev.map(card =>
      card.id === cardId
        ? { ...card, sites: card.sites.filter(site => site !== siteToRemove) }
        : card
    ));
  };

  const removeEmployeeFromCard = (cardId: string, employeeToRemove: string) => {
    setTaskCards(prev => prev.map(card =>
      card.id === cardId
        ? { ...card, employees: card.employees.filter(emp => emp !== employeeToRemove) }
        : card
    ));
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setApiError(null);

      if (!selectedClient || !selectedProject || !selectedCircle) {
        setApiError('Please select Client, Project, and Circle');
        return;
      }

      if (taskCards.length === 0) {
        setApiError('Please create at least one task card');
        return;
      }

      const selectedClientObj = clients.find(c => c.company_name === selectedClient);
      const selectedProjectObj = projects.find(p => p.name === selectedProject);
      const selectedCircleObj = circles.find(c => c.code === selectedCircle);
      const selectedPOObj = purchaseOrders.find(po => po.po_number === selectedPO);

      if (!selectedClientObj || !selectedProjectObj || !selectedCircleObj) {
        setApiError('Invalid Client, Project, or Circle selection');
        return;
      }

      const employeePayload = taskCards.map(card => {
        const typeObj = types.find(t => t.name === card.type);
        if (!typeObj) {
          throw new Error(`Type ${card.type} not found`);
        }

        const activityIds = card.activities.map(activityName => {
          const activityObj = activities.find(a => a.name === activityName);
          if (!activityObj) {
            throw new Error(`Activity ${activityName} not found`);
          }
          return { id: activityObj.id };
        });

        const siteIds = card.sites.map(siteName => {
          const siteObj = sites.find(s => `${s.site_id} - ${s.name}` === siteName);
          if (!siteObj) {
            throw new Error(`Site ${siteName} not found`);
          }
          return { id: siteObj.id };
        });

        const employeeObj = employees.find(e =>
          `${e.name} (${e.code})` === card.employees[0]
        );
        if (!employeeObj) {
          throw new Error(`Employee ${card.employees[0]} not found`);
        }

        return {
          id: employeeObj.id,
          site: siteIds,
          type: [{
            id: typeObj.id,
            activity: activityIds
          }]
        };
      });

      const payload = {
        po_id: selectedPOObj?.id || null,
        client_id: selectedClientObj.id,
        project_id: selectedProjectObj.id,
        circle_id: selectedCircleObj.id,
        employee: employeePayload
      };

      const response = await apiCall('/work/assign', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (response.success) {
        alert(response.message || 'Work assignment created successfully!');

        setSelectedClient('');
        setSelectedProject('');
        setSelectedPO('');
        setSelectedCircle('');
        setSelectedTypeActivity('');
        setTaskCards([]);
        setSiteActivityMap({});
        setPurchaseOrders([]);
        setFilteredProjects([]);
        setTypes([]);
        setSites([]);
        setActivities([]);
        setSelectedActivities({});
      } else {
        throw new Error(response.message || 'Failed to create work assignment');
      }

    } catch (error) {
      setApiError('Error creating work assignment: ' + (error instanceof Error ? error.message : 'Unknown error'));
      console.error('Submit error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchClients();
    }
  }, [sessionStatus]);

  // Get filtered functions
  const getFilteredProjects = () => {
    return filteredProjects;
  };

  const getFilteredCircles = () => {
    console.log('Filtered circles:', circles);
    return circles;
  };

  const getFilteredSites = () => {
    const filtered = sites.filter(site =>
      !siteSearch ||
      site.site_id.toLowerCase().includes(siteSearch.toLowerCase()) ||
      site.name.toLowerCase().includes(siteSearch.toLowerCase())
    );
    console.log('Filtered sites:', filtered);
    return filtered;
  };

  const getFilteredItems = (section: 'activity' | 'site') => {
    const filtered = section === 'activity'
      ? currentActivityList.filter(item =>
        !activitySearch || item.toLowerCase().includes(activitySearch.toLowerCase())
      )
      : getFilteredSites().map(s => `${s.site_id} - ${s.name}`);
    console.log(`Filtered ${section}:`, filtered);
    return filtered;
  };

  const getFilteredTypes = () => {
    const filtered = types.filter(type =>
      !typeActivitySearch || type.name.toLowerCase().includes(typeActivitySearch.toLowerCase())
    );
    console.log('Filtered types:', filtered);
    return filtered;
  };

  if (sessionStatus === "loading") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <p className="text-gray-600">Please log in to access this page.</p>
      </div>
    );
  }

  return (
    <>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />

      <div className="container mx-auto bg-white dark:bg-gray-900 min-h-screen">
        <div className="flex justify-between items-center mb-1 mt-[-6px]">
          {/* Dropdown */}
          <div className="flex items-center space-x-2">
            <select className="pr-1 pl-[3px] text-xl font-medium text-gray-900 dark:text-gray-100 bg-transparent border-none outline-none cursor-pointer hover:text-gray-700 dark:hover:text-gray-300">
              <option>Assign Task</option>
              <option>Task</option>
            </select>
          </div>
          <div className="flex items-center space-x-1">
            <button className="pl-2 pr-1.5 py-0.5 border border-[#E5E5E5] dark:border-[#E5E5E5] rounded-[3px] text-[#5C5C5C] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-xs gap-1">
              <span>Add Filter</span>
              <span className="bg-white text-[#5C5C5C] dark:bg-gray-600 text-[10px] w-3 h-3 flex items-center justify-center rounded-sm">
                +
              </span>
            </button>

            <button className="px-2 py-0.5 gap-1 bg-[#F7AC25] hover:bg-[#E8993F] border border-[#F7AC25] text-white font-medium rounded-[3px] flex items-center text-xs">
              <span>New</span>
              <span className="bg-white text-[8px] text-[#F7AC25] w-2.5 h-2.5 flex items-center justify-center rounded">
                +
              </span>
            </button>

            <button className="px-1.5 py-1 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          </div>
        </div>

        {apiError && (
          <div style={{
            width: '1424px',
            padding: '10px',
            marginTop: '10px',
            backgroundColor: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '6px',
            color: '#dc2626',
            fontSize: '14px'
          }}>
            {apiError}
          </div>
        )}

        <div className="w-full max-w-full h-auto min-h-screen  mx-2 ">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 mt-2 mr-2 ">
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Client Name</label>
              <div className="relative">
                <select
                  value={selectedClient}
                  onChange={(e) => handleClientChange(e.target.value)}
                  disabled={isLoadingClients}
                  className={`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 ${selectedClient ? "text-black" : "text-[#b1b1b1] px-1"
                    }`}
                >
                  <option value="">
                    {isLoadingClients ? 'Loading...' : 'Select Client'}
                  </option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.company_name}>
                      {client.company_name}
                    </option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#B1B1B1] pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="0,0 10,0 5,6" />
                </svg>
              </div>
            </div>
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Project</label>
              <div className="relative">
                <select
                  value={selectedProject}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  disabled={isLoadingProjects || !selectedClient}
                  className={`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 ${selectedProject ? "text-black" : "text-[#b1b1b1] px-1"
                    }`}
                >
                  <option value="">
                    {!selectedClient ? 'Select Client First' :
                      isLoadingProjects ? 'Loading...' :
                        filteredProjects.length === 0 ? 'No Projects Available' : 'Select Project'}
                  </option>
                  {getFilteredProjects().map((project) => (
                    <option key={project.id} value={project.name}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#B1B1B1] pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="0,0 10,0 5,6" />
                </svg>
              </div>
            </div>
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>PO Number</label>
              <div className="relative">
                <select
                  value={selectedPO}
                  onChange={(e) => handlePOChange(e.target.value)}
                  disabled={isLoadingPOs || !selectedProject}
                  className={`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 ${selectedPO ? "text-black" : "text-[#b1b1b1] px-1"
                    }`}
                >
                  <option value="">
                    {!selectedProject ? 'Select Project First' :
                      isLoadingPOs ? 'Loading...' :
                        purchaseOrders.length === 0 ? 'No POs Available' : 'Select PO'}
                  </option>
                  {purchaseOrders.map((po) => (
                    <option key={po.id} value={po.po_number}>
                      {po.po_number}
                    </option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#B1B1B1] pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="0,0 10,0 5,6" />
                </svg>
              </div>
            </div>
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Circle</label>
              <div className="relative">
                <select
                  value={selectedCircle}
                  onChange={(e) => handleCircleChange(e.target.value)}
                  disabled={isLoadingCircles}
                  className={`w-full min-h-[34px] sm:min-h-[38px] border border-[#e3e3e3] outline-none appearance-none px-1 ${selectedCircle ? "text-black" : "text-[#b1b1b1] px-1"
                    }`}
                >
                  <option value="">
                    {isLoadingCircles ? 'Loading...' : 'Select Circle'}
                  </option>
                  {getFilteredCircles().map((circle) => (
                    <option key={circle.id} value={circle.code}>
                      {circle.code} - {circle.name}
                    </option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-[#B1B1B1] pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="0,0 10,0 5,6" />
                </svg>
              </div>
            </div>
            <div className="flex flex-col font-normal text-sm sm:text-[14px] w-full text-black relative">
              <label>Type / Activity</label>
              <div
                onClick={toggleTypeActivityDropdown}
                style={{
                  width: '100%',
                  height: '45px',
                  border: '1px solid rgba(227, 227, 227, 1)',
                  color: selectedTypeActivity ? '#000' : 'rgba(177, 177, 177, 1)',
                  outline: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 12px',
                  cursor: selectedProject ? 'pointer' : 'not-allowed',
                  background: 'white',
                  opacity: selectedProject ? 1 : 0.5
                }}
              >
                <span style={{ flex: 1 }}>
                  {!selectedProject ? 'Select Project First' :
                    isLoadingTypes || isLoadingActivities ? 'Loading...' :
                      'Select Type & Activities'}
                </span>
                <i className={`fa fa-chevron-${typeActivityDropdownOpen ? 'up' : 'down'}`}></i>
              </div>
              {typeActivityDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  top: '73px',
                  left: 0,
                  width: '100%',
                  maxHeight: '400px',
                  backgroundColor: 'white',
                  border: '1px solid rgba(227, 227, 227, 1)',
                  borderTop: 'none',
                  zIndex: 1000,
                  overflowY: 'auto',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{
                    padding: '10px',
                    borderBottom: '1px solid rgba(227, 227, 227, 1)'
                  }}>
                    <input
                      type="text"
                      placeholder="Search Types..."
                      value={typeActivitySearch}
                      onChange={(e) => setTypeActivitySearch(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid rgba(227, 227, 227, 1)',
                        borderRadius: '4px',
                        outline: 'none',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                  <div style={{ padding: '5px' }}>
                    {getFilteredTypes().map((type) => (
                      <div key={type.id} style={{ marginBottom: '5px' }}>
                        <div
                          onClick={() => toggleTypeExpansion(type.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 12px',
                            backgroundColor: expandedTypeId === type.id ? '#f0f8ff' : '#f9f9f9',
                            border: '1px solid #e0e0e0',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '14px'
                          }}
                        >
                          <span style={{ fontWeight: 500, color: '#333' }}>
                            {type.name || 'Unnamed Type'}
                          </span>
                          <i className={`fa fa-chevron-${expandedTypeId === type.id ? 'up' : 'down'}`}
                            style={{ color: '#1d4ed8', fontSize: '12px' }}></i>
                        </div>
                        {expandedTypeId === type.id && (
                          <div style={{
                            marginTop: '5px',
                            padding: '10px',
                            border: '1px solid #e0e0e0',
                            borderRadius: '4px',
                            backgroundColor: 'white'
                          }}>
                            <div style={{
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#666',
                              marginBottom: '8px',
                              borderBottom: '1px solid #f0f0f0',
                              paddingBottom: '5px'
                            }}>
                              Select Activities (Multiple):
                            </div>
                            {isLoadingActivities ? (
                              <div style={{ fontSize: '12px', color: '#999', textAlign: 'center' }}>
                                Loading activities...
                              </div>
                            ) : activities.length === 0 ? (
                              <div style={{ fontSize: '12px', color: '#999', textAlign: 'center' }}>
                                No activities available
                              </div>
                            ) : (
                              activities.map((activity) => (
                                <div key={activity.id} style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  padding: '4px 0',
                                  cursor: 'pointer'
                                }}>
                                  <input
                                    type="checkbox"
                                    checked={selectedActivities[type.id]?.includes(activity.id) || false}
                                    onChange={() => handleActivitySelection(type.id, activity.id)}
                                    style={{ marginRight: '8px' }}
                                  />
                                  <span style={{
                                    fontSize: '13px',
                                    color: '#555'
                                  }}>
                                    {activity.name || 'Unnamed Activity'}
                                  </span>
                                </div>
                              ))
                            )}
                            <div style={{
                              marginTop: '10px',
                              paddingTop: '10px',
                              borderTop: '1px solid #f0f0f0',
                              display: 'flex',
                              justifyContent: 'flex-end'
                            }}>
                              <button
                                onClick={addTypeWithActivities}
                                disabled={!selectedActivities[type.id]?.length}
                                style={{
                                  padding: '6px 12px',
                                  backgroundColor: selectedActivities[type.id]?.length ? '#1d4ed8' : '#ccc',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                  cursor: selectedActivities[type.id]?.length ? 'pointer' : 'not-allowed'
                                }}
                              >
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {getFilteredTypes().length === 0 && (
                      <div style={{ fontSize: '12px', color: '#999', textAlign: 'center', padding: '10px' }}>
                        No types available
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Container */}
          <div className="grid md:[grid-template-columns:9fr_9fr_1fr_9fr] grid-cols-4 mt-4 gap-2 mr-2">
            {/* Employee/Vendor Section */}
            <div className="relative  border border-[#E7E7E7] shadow-md  bg-white h-[90vh]">
              <div className="font-medium text-sm ml-2 mt-3 text-[#1763D0] relative w-fit">
                <select
                  value={selectedCriteria}
                  onChange={(e) => handleCriteriaChange(e.target.value)}
                  className="appearance-none text-sm font-medium text-[#1763D0] border-none bg-transparent outline-none cursor-pointer pr-7 pl-1"
                >
                  <option value="Employee">Employee</option>
                  <option value="Vendor">Vendor</option>
                </select>

                {/* Arrow inside select */}
                <svg
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-[#1763D0] pointer-events-none"
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polygon points="0,0 10,0 5,6" />
                </svg>
              </div>

              <div className="w-full mt-2.5 border-b border-[#E7E7E7]"></div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  onClick={() => toggleDropdown('activity')}
                  style={{
                    width: '381px',
                    height: '45px',
                    marginTop: '11px',
                    marginLeft: '18px',
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    background: 'white',
                    fontSize: '16px',
                    color: 'rgba(177, 177, 177, 1)',
                    border: '1px solid rgba(227, 227, 227, 1)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="text"
                    placeholder={selectedCriteria === 'Vendor' ? 'Select Vendor' : 'Select Employee'}
                    readOnly
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      flex: 1,
                      fontSize: '14px',
                      cursor: 'pointer',
                      fontFamily: 'Inter',
                      fontWeight: 400,
                      color: 'rgba(177, 177, 177, 1)'
                    }}
                  />
                  <i className="fa fa-chevron-down"></i>
                </div>
                {activityDropdownOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', background: 'transparent', margin: 0 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      width: '381px',
                      height: '45px',
                      padding: '0 10px',
                      marginTop: '7px',
                      marginLeft: '18px',
                      gap: '8px',
                      background: 'transparent',
                      border: '1px solid rgba(227, 227, 227, 1)'
                    }}>
                      <i className="fa fa-search" style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}></i>
                      <input
                        type="text"
                        placeholder="Search"
                        value={activitySearch}
                        onChange={(e) => filterList('activity', e.target.value)}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          fontSize: '12px',
                          background: 'transparent'
                        }}
                      />
                      <i
                        className="fa fa-plus"
                        onClick={() => setShowActivityNewWrapper(true)}
                        style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}
                      ></i>
                    </div>
                    {activitySuggestion && (
                      <div style={{
                        display: 'flex',
                        marginLeft: '18px',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        paddingLeft: '10px',
                        width: '381px',
                        height: '45px',
                        border: '1px solid rgba(227, 227, 227, 1)',
                        borderRadius: '4px',
                        marginTop: '6px',
                        fontFamily: 'inter'
                      }}>
                        <span style={{
                          fontSize: '14px',
                          color: '#444',
                          flexGrow: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden'
                        }}>Not found. Add item</span>
                        <div style={{ display: 'flex', gap: '3px', marginLeft: '20px' }}>
                          <button
                            onClick={() => handleYes('activity', activitySuggestion)}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >Yes</button>
                          <button
                            onClick={() => cancelAddSuggestion('activity')}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >No</button>
                        </div>
                      </div>
                    )}
                    {showActivityNewWrapper && (
                      <div style={{
                        width: '391px',
                        height: '45px',
                        marginLeft: '18px',
                        marginTop: '5px',
                        display: 'flex',
                        justifyContent: 'center',
                        padding: '6px 0'
                      }}>
                        <input
                          type="text"
                          placeholder="New Employee/Vendor"
                          value={activityNewInput}
                          onChange={(e) => setActivityNewInput(e.target.value)}
                          style={{
                            marginLeft: '-5px',
                            width: '341px',
                            height: '45px',
                            padding: '8px',
                            fontSize: '12px',
                            border: '1px solid rgba(227, 227, 227, 1)',
                            background: 'white',
                            outline: 'none'
                          }}
                        />
                        <button
                          onClick={() => addNewItem('activity')}
                          style={{
                            width: '40px',
                            height: '45px',
                            backgroundColor: '#3c6cf0',
                            color: 'white',
                            border: 'none',
                            padding: '2px',
                            fontSize: '14px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >Add</button>
                      </div>
                    )}
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, maxHeight: '300px', overflowY: 'auto' }}>
                      {getFilteredItems('activity').map((item, index) => (
                        <li
                          key={index}
                          style={{
                            width: '381px',
                            height: '35px',
                            marginTop: '7px',
                            marginLeft: '18px',
                            color: 'rgba(0, 0, 0, 1)',
                            padding: '10px 8px',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            fontFamily: 'inter',
                            fontWeight: 300,
                            gap: '8px',
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'background 0.2s ease-in-out'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f9fafb';
                            const btn = e.currentTarget.querySelector('.list-add-btn') as HTMLElement;
                            if (btn) btn.style.display = 'inline';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            const btn = e.currentTarget.querySelector('.list-add-btn') as HTMLElement;
                            if (btn) btn.style.display = 'none';
                          }}
                          onClick={() => addEmployeeToCard(item)}
                        >
                          <span style={{ marginRight: '0px', fontFamily: 'inter', fontSize: '12px', fontWeight: 300 }}>
                            &gt;&gt;
                          </span>
                          <span style={{ flex: 1, fontWeight: 300, fontSize: '15px', fontFamily: 'Inter' }}>
                            {item}
                          </span>
                          <button
                            className="list-add-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              addEmployeeToCard(item);
                            }}
                            style={{
                              display: 'none',
                              background: 'none',
                              border: 'none',
                              color: 'rgba(14, 58, 122, 1)',
                              cursor: 'pointer',
                              fontSize: '20px',
                              transition: 'color 0.2s'
                            }}
                          >+</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div style={{
                width: '100%',
                position: 'absolute',
                background: 'rgba(243, 243, 243, 1)',
                height: '85px',
                borderRadius: '8px',
                display: 'flex',
                top: '771px'
              }}></div>
            </div>
            <div style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid rgba(231, 231, 231, 1)',
              boxShadow: '0px 4px 8px 3px rgba(159, 159, 159, 0.25)',
              width: '417px',
              height: '856px',
              borderRadius: '8px'
            }}>
              <h3 style={{
                fontFamily: 'Inter',
                fontWeight: 500,
                fontSize: '18px',
                marginLeft: '20px',
                marginTop: '20px',
                color: '#1d4ed8',
                margin: 0,
              }}>Site ID</h3>
              <div style={{
                height: '1px',
                marginTop: '10px',
                borderBottom: '1px solid rgba(231, 231, 231, 1)'
              }}></div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  onClick={() => toggleDropdown('site')}
                  style={{
                    width: '381px',
                    height: '45px',
                    marginTop: '11px',
                    marginLeft: '18px',
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    background: 'white',
                    fontSize: '16px',
                    color: 'rgba(177, 177, 177, 1)',
                    border: '1px solid rgba(227, 227, 227, 1)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="text"
                    placeholder="Select Sites"
                    readOnly
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      flex: 1,
                      fontSize: '14px',
                      cursor: 'pointer',
                      fontFamily: 'Inter',
                      fontWeight: 400,
                      color: 'rgba(177, 177, 177, 1)'
                    }}
                  />
                  <i className="fa fa-chevron-down"></i>
                </div>
                {siteDropdownOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', background: 'transparent', margin: 0 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      width: '381px',
                      height: '45px',
                      padding: '0 10px',
                      marginTop: '7px',
                      marginLeft: '18px',
                      gap: '8px',
                      background: 'transparent',
                      border: '1px solid rgba(227, 227, 227, 1)'
                    }}>
                      <i className="fa fa-search" style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}></i>
                      <input
                        type="text"
                        placeholder="Search Sites"
                        value={siteSearch}
                        onChange={(e) => filterList('site', e.target.value)}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          fontSize: '12px',
                          background: 'transparent'
                        }}
                      />
                      <i
                        className="fa fa-plus"
                        onClick={() => setShowSiteNewWrapper(true)}
                        style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}
                      ></i>
                    </div>
                    {siteSuggestion && (
                      <div style={{
                        display: 'flex',
                        marginLeft: '18px',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        paddingLeft: '10px',
                        width: '381px',
                        height: '45px',
                        border: '1px solid rgba(227, 227, 227, 1)',
                        borderRadius: '4px',
                        marginTop: '6px',
                        fontFamily: 'inter'
                      }}>
                        <span style={{
                          fontSize: '14px',
                          color: '#444',
                          flexGrow: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden'
                        }}>Not found. Add item</span>
                        <div style={{ display: 'flex', gap: '3px', marginLeft: '20px' }}>
                          <button
                            onClick={() => handleYes('site', siteSuggestion)}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >Yes</button>
                          <button
                            onClick={() => cancelAddSuggestion('site')}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >No</button>
                        </div>
                      </div>
                    )}
                    {showSiteNewWrapper && (
                      <div style={{
                        width: '391px',
                        height: '45px',
                        marginLeft: '18px',
                        marginTop: '5px',
                        display: 'flex',
                        justifyContent: 'center',
                        padding: '6px 0'
                      }}>
                        <input
                          type="text"
                          placeholder="New Site"
                          value={siteNewInput}
                          onChange={(e) => setSiteNewInput(e.target.value)}
                          style={{
                            marginLeft: '-5px',
                            width: '341px',
                            height: '45px',
                            padding: '8px',
                            fontSize: '12px',
                            border: '1px solid rgba(227, 227, 227, 1)',
                            background: 'white',
                            outline: 'none'
                          }}
                        />
                        <button
                          onClick={() => addNewItem('site')}
                          style={{
                            width: '40px',
                            height: '45px',
                            backgroundColor: '#3c6cf0',
                            color: 'white',
                            border: 'none',
                            padding: '2px',
                            fontSize: '14px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >Add</button>
                      </div>
                    )}
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, maxHeight: '400px', overflowY: 'auto' }}>
                      {getFilteredSites().map((site) => (
                        <li
                          key={site.id}
                          style={{
                            width: '381px',
                            marginTop: '7px',
                            marginLeft: '18px',
                            color: 'rgba(0, 0, 0, 1)',
                            padding: '10px 8px',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            fontFamily: 'inter',
                            fontWeight: 300,
                            gap: '8px',
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'background 0.2s ease-in-out'
                          }}
                          onClick={() => addSiteToCard(`${site.site_id} - ${site.name}`)}
                        >
                          <span style={{ marginRight: '0px', fontFamily: 'inter', fontSize: '12px', fontWeight: 300 }}>
                            &gt;&gt;
                          </span>
                          <div style={{ flex: 1, fontWeight: 300, fontSize: '13px', fontFamily: 'Inter' }}>
                            <div style={{ fontWeight: '500', color: '#1d4ed8' }}>{site.site_id}</div>
                            <div style={{ fontSize: '11px', color: '#666' }}>{site.name}</div>
                            <div style={{ fontSize: '10px', color: '#999' }}>{site.address || 'No address'}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div style={{
                width: '100%',
                position: 'absolute',
                background: 'rgba(243, 243, 243, 1)',
                height: '85px',
                borderRadius: '8px',
                display: 'flex',
                top: '771px'
              }}></div>
            </div>
            <div style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid rgba(231, 231, 231, 1)',
              boxShadow: '0px 4px 8px 3px rgba(159, 159, 159, 0.25)',
              width: '561px',
              height: '856px',
              borderRadius: '8px'
            }}>
              <h3 style={{
                fontFamily: 'Inter',
                fontWeight: 500,
                fontSize: '18px',
                marginLeft: '20px',
                marginTop: '20px',
                color: '#1d4ed8',
                margin: 0,
              }}>Task Card</h3>
              <div style={{
                height: '1px',
                marginTop: '10px',
                borderBottom: '1px solid rgba(231, 231, 231, 1)'
              }}></div>
              <div style={{
                width: '100%',
                maxHeight: '700px',
                overflowY: 'auto',
                padding: '10px'
              }}>
                {taskCards.map((card) => (
                  <div
                    key={card.id}
                    style={{
                      width: '525px',
                      minHeight: '100px',
                      border: `1px solid ${card.isSelected ? '#1d4ed8' : 'rgba(231, 231, 231, 1)'}`,
                      borderRadius: '8px',
                      marginBottom: '10px',
                      padding: '10px',
                      backgroundColor: card.isSelected ? '#f0f8ff' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onClick={() => toggleCardSelection(card.id, card.type)}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px'
                    }}>
                      <span style={{
                        fontFamily: 'Inter',
                        fontWeight: 500,
                        fontSize: '14px',
                        color: '#1d4ed8'
                      }}>
                        {card.type}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCard(card.id);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#dc2626',
                          fontSize: '14px',
                          cursor: 'pointer'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{
                        fontFamily: 'Inter',
                        fontWeight: 400,
                        fontSize: '12px',
                        color: '#666'
                      }}>
                        Activities: {card.activities.join(', ') || 'None'}
                      </span>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{
                        fontFamily: 'Inter',
                        fontWeight: 400,
                        fontSize: '12px',
                        color: '#666'
                      }}>
                        Sites: {card.sites.length > 0 ? card.sites.map((site, index) => (
                          <span key={index}>
                            {site}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeSiteFromCard(card.id, site);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#dc2626',
                                marginLeft: '5px',
                                cursor: 'pointer'
                              }}
                            >
                              x
                            </button>
                            {index < card.sites.length - 1 && ', '}
                          </span>
                        )) : 'None'}
                      </span>
                    </div>
                    <div>
                      <span style={{
                        fontFamily: 'Inter',
                        fontWeight: 400,
                        fontSize: '12px',
                        color: '#666'
                      }}>
                        Employees: {card.employees.length > 0 ? card.employees.map((emp, index) => (
                          <span key={index}>
                            {emp}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeEmployeeFromCard(card.id, emp);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#dc2626',
                                marginLeft: '5px',
                                cursor: 'pointer'
                              }}
                            >
                              x
                            </button>
                            {index < card.employees.length - 1 && ', '}
                          </span>
                        )) : 'None'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{
                width: '100%',
                position: 'absolute',
                background: 'rgba(243, 243, 243, 1)',
                height: '85px',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                paddingRight: '20px',
                top: '771px'
              }}>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  style={{
                    width: '120px',
                    height: '40px',
                    backgroundColor: isSubmitting ? '#ccc' : '#1d4ed8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                  }}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TypeActivityCreation;