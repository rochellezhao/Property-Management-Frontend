import { useState, useEffect, FormEvent } from 'react';
import { Toaster, toast } from 'sonner';
import { 
  Building2, 
  Plus, 
  Search, 
  ArrowLeft, 
  DollarSign, 
  Receipt, 
  MapPin, 
  Home,
  LayoutDashboard,
  Loader2,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { api } from './services/api';
import { Property, Income, Expense } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'name' | 'type' | 'city'>('all');

  // Fetch all properties initially
  useEffect(() => {
    fetchProperties();
  }, []);

  // Real-time search filtering
  useEffect(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) {
      setProperties(allProperties);
      return;
    }

    const filtered = allProperties.filter(p => {
      const name = p.name?.toLowerCase() || '';
      const city = p.city?.toLowerCase() || '';
      const type = p.property_type?.toLowerCase() || '';
      const address = p.address?.toLowerCase() || '';

      // Smart matching: map common terms to property types
      const checkMatch = (val: string) => {
        if (val.includes(query)) return true;
        // Keep some legacy mappings just in case
        if (query === 'residential' && (val.includes('house') || val.includes('condo') || val.includes('townhome'))) return true;
        return false;
      };

      if (searchType === 'name') return name.includes(query);
      if (searchType === 'city') return city.includes(query);
      if (searchType === 'type') return checkMatch(type);
      
      // 'all' or default: search across everything
      return name.includes(query) || 
             city.includes(query) || 
             checkMatch(type) || 
             address.includes(query);
    });

    setProperties(filtered);
  }, [searchQuery, searchType, allProperties]);

  const fetchProperties = async (showToast = false) => {
    if (showToast) setLoading(true);
    try {
      const data = await api.getProperties();
      setAllProperties(data);
      // The useEffect will handle setting the 'properties' state based on current search
      if (showToast) toast.success('Properties refreshed');
    } catch (error) {
      toast.error('Failed to load properties');
    } finally {
      if (showToast) setLoading(false);
    }
  };

  const handleSearch = () => {
    // Re-fetch to ensure data is fresh, which also re-triggers the filter
    fetchProperties(true);
  };

  const navigateToDetail = (id: number) => {
    setSelectedPropertyId(id);
    setView('detail');
  };

  const navigateToList = () => {
    setView('list');
    setSelectedPropertyId(null);
    fetchProperties();
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] font-sans text-stone-900 relative">
      {/* Background Image with Overlay */}
      <div 
        className="fixed inset-0 z-0 opacity-[0.04] pointer-events-none"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=2158&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/70 backdrop-blur-md border-b border-stone-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-stone-800 p-2 rounded-lg text-white">
            <Building2 size={24} />
          </div>
          <h1 className="text-xl font-medium tracking-tight text-stone-900">Alex's Property Management</h1>
        </div>
        
        {view === 'list' && (
          <AddPropertyDialog onPropertyAdded={fetchProperties} />
        )}
      </header>

      <main className="max-w-7xl mx-auto p-6 relative z-10">
        <AnimatePresence mode="wait">
          {view === 'list' ? (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Search Bar */}
              <div className="flex flex-col md:flex-row gap-4 bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-stone-200 shadow-sm">
                <div className="flex-1 flex gap-2">
                  <Select value={searchType} onValueChange={(v: any) => setSearchType(v)}>
                    <SelectTrigger className="w-[140px] bg-white/50">
                      <SelectValue placeholder="Search by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Fields</SelectItem>
                      <SelectItem value="name">Name</SelectItem>
                      <SelectItem value="type">Type</SelectItem>
                      <SelectItem value="city">City</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                    <Input 
                      placeholder={`Search properties...`} 
                      className="pl-10 pr-10 bg-white/50"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
                <Button onClick={handleSearch} className="bg-stone-800 hover:bg-stone-700">
                  Search
                </Button>
              </div>

              {/* Properties Grid */}
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="animate-spin text-stone-900" size={40} />
                  <p className="text-stone-500 font-medium">Loading properties...</p>
                </div>
              ) : properties.length === 0 ? (
                <div className="text-center py-20 bg-white/40 backdrop-blur-sm rounded-xl border border-dashed border-stone-300">
                  <LayoutDashboard className="mx-auto text-stone-300 mb-4" size={48} />
                  <h3 className="text-lg font-medium text-stone-900">
                    {searchQuery ? `No results for "${searchQuery}"` : "No properties found"}
                  </h3>
                  <p className="text-stone-500">
                    {searchQuery 
                      ? "Try a different search term or check your filters." 
                      : "Get started by adding your first property."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <PropertyCard 
                      key={property.property_id} 
                      property={property} 
                      onClick={() => navigateToDetail(property.property_id)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <PropertyDetailView 
                propertyId={selectedPropertyId!} 
                onBack={navigateToList} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

interface PropertyCardProps {
  property: Property;
  onClick: () => void;
}

function PropertyCard({ property, onClick }: PropertyCardProps) {
  return (
    <Card 
      className="group hover:shadow-lg transition-all cursor-pointer border-stone-200 overflow-hidden bg-white/80 backdrop-blur-sm"
      onClick={onClick}
    >
      <div className="h-1 bg-stone-800 opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold text-stone-900">{property.name}</CardTitle>
          <Badge variant="secondary" className="bg-stone-100 text-stone-700 hover:bg-stone-200 border-stone-200">
            {property.property_type}
          </Badge>
        </div>
        <CardDescription className="flex items-center gap-1 text-stone-500">
          <MapPin size={14} />
          {property.city}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-stone-600 line-clamp-2">{property.address}</p>
      </CardContent>
      <CardFooter className="pt-0 flex justify-end">
        <Button variant="ghost" size="sm" className="text-stone-600 hover:text-stone-900 hover:bg-stone-100 p-0 h-auto font-medium">
          View Details →
        </Button>
      </CardFooter>
    </Card>
  );
}

function AddPropertyDialog({ onPropertyAdded }: { onPropertyAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    property_type: 'House',
    monthly_rent: '',
    tenant_name: ''
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Generate a random ID for the property as required by the API
      const property_id = Math.floor(Math.random() * 1000000);
      await api.createProperty({
        ...formData,
        property_id,
        monthly_rent: parseFloat(formData.monthly_rent) || 0,
        tenant_name: formData.tenant_name || null
      });
      toast.success('Property added successfully');
      onPropertyAdded();
      setOpen(false);
      setFormData({ 
        name: '', 
        address: '', 
        city: '', 
        state: '', 
        postal_code: '', 
        property_type: 'House', 
        monthly_rent: '', 
        tenant_name: '' 
      });
    } catch (error) {
      toast.error('Failed to add property. Check if all fields are correct.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button className="bg-stone-800 hover:bg-stone-700 gap-2">
          <Plus size={18} />
          Add Property
        </Button>
      } />
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add New Property</DialogTitle>
            <DialogDescription>
              Enter the details of the new property to manage.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="name">Property Name</Label>
              <Input 
                id="name" 
                required 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Sunset Apartments" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="type">Property Type</Label>
              <Select 
                value={formData.property_type} 
                onValueChange={(v) => setFormData({...formData, property_type: v})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="House">House</SelectItem>
                  <SelectItem value="Condo">Condo</SelectItem>
                  <SelectItem value="Townhome">Townhome</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rent">Monthly Rent ($)</Label>
              <Input 
                id="rent" 
                type="number"
                required 
                value={formData.monthly_rent}
                onChange={(e) => setFormData({...formData, monthly_rent: e.target.value})}
                placeholder="0.00" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="city">City</Label>
              <Input 
                id="city" 
                required 
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
                placeholder="e.g. San Francisco" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="state">State</Label>
              <Input 
                id="state" 
                required 
                value={formData.state}
                onChange={(e) => setFormData({...formData, state: e.target.value})}
                placeholder="e.g. CA" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="zip">Postal Code</Label>
              <Input 
                id="zip" 
                required 
                value={formData.postal_code}
                onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
                placeholder="e.g. 94103" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="tenant">Tenant Name (Optional)</Label>
              <Input 
                id="tenant" 
                value={formData.tenant_name}
                onChange={(e) => setFormData({...formData, tenant_name: e.target.value})}
                placeholder="e.g. John Doe" 
              />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="address">Full Address</Label>
              <Input 
                id="address" 
                required 
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="123 Main St, Apt 4B" 
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-stone-800 hover:bg-stone-700">
              {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Create Property
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PropertyDetailView({ propertyId, onBack }: { propertyId: number, onBack: () => void }) {
  const [property, setProperty] = useState<Property | null>(null);
  const [income, setIncome] = useState<Income[]>([]);
  const [allIncome, setAllIncome] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [allExpenses, setAllExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, [propertyId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pData, iData, eData] = await Promise.all([
        api.getProperty(propertyId),
        api.getIncome(propertyId),
        api.getExpenses(propertyId)
      ]);
      setProperty(pData);
      setIncome(iData);
      setAllIncome(iData);
      setExpenses(eData);
      setAllExpenses(eData);
    } catch (error) {
      toast.error('Failed to load property details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4">
        <Loader2 className="animate-spin text-stone-900" size={40} />
        <p className="text-stone-500 font-medium">Loading details...</p>
      </div>
    );
  }

  if (!property) return null;

  const totalIncome = income.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="gap-2 text-stone-600 hover:text-stone-900 -ml-2">
        <ArrowLeft size={18} />
        Back to Properties
      </Button>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Info */}
        <div className="lg:w-1/3 space-y-6">
          <Card className="border-stone-200 shadow-sm overflow-hidden bg-white/80 backdrop-blur-sm">
            <div className="h-24 bg-stone-900 flex items-center justify-center">
              <Building2 size={48} className="text-white opacity-20" />
            </div>
            <CardHeader className="-mt-12">
              <div className="bg-white p-2 rounded-xl shadow-md w-fit mb-4">
                <Home size={32} className="text-stone-900" />
              </div>
              <CardTitle className="text-2xl font-bold">{property.name}</CardTitle>
              <CardDescription className="flex items-center gap-1">
                <MapPin size={14} />
                {property.city}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-stone-100">
                <span className="text-sm text-stone-500">Type</span>
                <Badge variant="outline">{property.property_type}</Badge>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-stone-100">
                <span className="text-sm text-stone-500">Monthly Rent</span>
                <span className="text-sm font-semibold">${property.monthly_rent?.toLocaleString()}</span>
              </div>
              <div className="space-y-1">
                <span className="text-sm text-stone-500">Location</span>
                <p className="text-sm font-medium">{property.address}</p>
                <p className="text-sm text-stone-600">{property.city}, {property.state} {property.postal_code}</p>
              </div>
              {property.tenant_name && (
                <div className="space-y-1 pt-2 border-t border-stone-100">
                  <span className="text-sm text-stone-500">Current Tenant</span>
                  <p className="text-sm font-medium">{property.tenant_name}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Summary Card */}
          <Card className="border-stone-200 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Financial Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-500">Total Income</span>
                <span className="font-semibold text-emerald-600">${totalIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-500">Total Expenses</span>
                <span className="font-semibold text-rose-600">-${totalExpenses.toLocaleString()}</span>
              </div>
              <div className="pt-4 border-t border-stone-100 flex justify-between items-center">
                <span className="font-medium">Net Profit</span>
                <span className={`text-lg font-bold ${netProfit >= 0 ? 'text-stone-900' : 'text-rose-600'}`}>
                  ${netProfit.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Content */}
        <div className="lg:w-2/3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-stone-100/50 p-1 rounded-xl backdrop-blur-sm">
              <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Overview</TabsTrigger>
              <TabsTrigger value="income" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Income</TabsTrigger>
              <TabsTrigger value="expenses" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Expenses</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-emerald-50 border-emerald-100">
                  <CardHeader className="pb-2">
                    <CardDescription className="text-emerald-700 font-medium">Recent Income</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-800">
                      {income.length > 0 ? `$${income[0].amount.toLocaleString()}` : '$0'}
                    </div>
                    <p className="text-xs text-emerald-600 mt-1">
                      {income.length > 0 ? `From ${income[0].description} on ${income[0].date}` : 'No records yet'}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-rose-50 border-rose-100">
                  <CardHeader className="pb-2">
                    <CardDescription className="text-rose-700 font-medium">Recent Expense</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-rose-800">
                      {expenses.length > 0 ? `$${expenses[0].amount.toLocaleString()}` : '$0'}
                    </div>
                    <p className="text-xs text-rose-600 mt-1">
                      {expenses.length > 0 ? `${expenses[0].description} on ${expenses[0].date}` : 'No records yet'}
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                  <AddTransactionDialog 
                    type="income" 
                    propertyId={propertyId} 
                    onAdded={fetchData} 
                  />
                  <AddTransactionDialog 
                    type="expense" 
                    propertyId={propertyId} 
                    onAdded={fetchData} 
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="income" className="mt-6 space-y-4">
              <div className="flex gap-2 bg-white p-3 rounded-xl border border-stone-200 shadow-sm">
                <Input 
                  type="date" 
                  className="max-w-[200px] bg-white/50" 
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setIncome(allIncome);
                      return;
                    }
                    // Filter locally for speed and reliability
                    const filtered = allIncome.filter(i => {
                      if (!i.date) return false;
                      // Handle both YYYY-MM-DD and full ISO strings
                      return i.date.startsWith(val);
                    });
                    setIncome(filtered);
                  }}
                />
                <p className="text-sm text-stone-500 self-center">Filter income by date</p>
              </div>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Income Records</CardTitle>
                    <CardDescription>All revenue generated by this property.</CardDescription>
                  </div>
                  <AddTransactionDialog 
                    type="income" 
                    propertyId={propertyId} 
                    onAdded={fetchData} 
                  />
                </CardHeader>
                <CardContent>
                  {income.length === 0 ? (
                    <div className="text-center py-10 text-stone-400">No income records found.</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {income.map((item) => (
                          <TableRow key={item.income_id}>
                            <TableCell className="font-medium">{item.date}</TableCell>
                            <TableCell>{item.description}</TableCell>
                            <TableCell className="text-right text-emerald-600 font-semibold">
                              ${item.amount.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="expenses" className="mt-6 space-y-4">
              <div className="flex flex-col md:flex-row gap-4 bg-white p-3 rounded-xl border border-stone-200 shadow-sm">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                  <Input 
                    placeholder="Filter expenses by description..." 
                    className="pl-10 bg-white/50"
                    onChange={(e) => {
                      const val = e.target.value.toLowerCase().trim();
                      if (!val) {
                        setExpenses(allExpenses);
                        return;
                      }

                      const filtered = allExpenses.filter(ex => 
                        (ex.description?.toLowerCase() || '').includes(val) ||
                        ex.category.toLowerCase().includes(val) ||
                        (ex.vendor?.toLowerCase() || '').includes(val)
                      );
                      setExpenses(filtered);
                    }}
                  />
                </div>
                <div className="flex gap-2 items-center">
                  <Input 
                    type="date" 
                    className="max-w-[200px] bg-white/50" 
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        setExpenses(allExpenses);
                        return;
                      }
                      const filtered = allExpenses.filter(ex => {
                        if (!ex.date) return false;
                        return ex.date.startsWith(val);
                      });
                      setExpenses(filtered);
                    }}
                  />
                  <p className="text-xs text-stone-500">Filter by date</p>
                </div>
              </div>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Expense Records</CardTitle>
                    <CardDescription>All costs associated with this property.</CardDescription>
                  </div>
                  <AddTransactionDialog 
                    type="expense" 
                    propertyId={propertyId} 
                    onAdded={fetchData} 
                  />
                </CardHeader>
                <CardContent>
                  {expenses.length === 0 ? (
                    <div className="text-center py-10 text-stone-400">No expense records found.</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Vendor</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {expenses.map((item) => (
                          <TableRow key={item.expense_id}>
                            <TableCell className="font-medium">{item.date}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">{item.category}</Badge>
                            </TableCell>
                            <TableCell>{item.vendor || '-'}</TableCell>
                            <TableCell className="max-w-[200px] truncate">{item.description || '-'}</TableCell>
                            <TableCell className="text-right text-rose-600 font-semibold">
                              ${item.amount.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function AddTransactionDialog({ type, propertyId, onAdded }: { type: 'income' | 'expense', propertyId: number, onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    source: '', // mapped to description for income
    category: 'Maintenance', // for expense
    vendor: '' // for expense
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const amount = parseFloat(formData.amount);
      const id = Math.floor(Math.random() * 1000000);
      
      if (type === 'income') {
        await api.addIncome(propertyId, { 
          income_id: id,
          amount, 
          date: formData.date, 
          description: formData.source 
        });
      } else {
        await api.addExpense(propertyId, { 
          expense_id: id,
          amount, 
          date: formData.date, 
          category: formData.category,
          vendor: formData.vendor || null,
          description: formData.description || null
        });
      }
      toast.success(`${type === 'income' ? 'Income' : 'Expense'} record added`);
      onAdded();
      setOpen(false);
      setFormData({ 
        amount: '', 
        date: new Date().toISOString().split('T')[0], 
        description: '', 
        source: '', 
        category: 'Maintenance', 
        vendor: '' 
      });
    } catch (error) {
      toast.error(`Failed to add ${type} record. Check if all fields are correct.`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button variant="outline" className={`gap-2 border-stone-200 text-stone-700 hover:bg-stone-50`}>
          {type === 'income' ? <DollarSign size={16} /> : <Receipt size={16} />}
          Add {type === 'income' ? 'Income' : 'Expense'}
        </Button>
      } />
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add {type === 'income' ? 'Income' : 'Expense'} Record</DialogTitle>
            <DialogDescription>
              Record a new financial transaction for this property.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount ($)</Label>
              <Input 
                id="amount" 
                type="number" 
                step="0.01" 
                required 
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                placeholder="0.00" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Input 
                id="date" 
                type="date" 
                required 
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
            
            {type === 'income' ? (
              <div className="grid gap-2">
                <Label htmlFor="source">Source / Description</Label>
                <Input 
                  id="source" 
                  required 
                  value={formData.source}
                  onChange={(e) => setFormData({...formData, source: e.target.value})}
                  placeholder="e.g. Monthly Rent" 
                />
              </div>
            ) : (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(v) => setFormData({...formData, category: v})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Maintenance">Maintenance</SelectItem>
                      <SelectItem value="Repairs">Repairs</SelectItem>
                      <SelectItem value="Utilities">Utilities</SelectItem>
                      <SelectItem value="Taxes">Taxes</SelectItem>
                      <SelectItem value="Insurance">Insurance</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="vendor">Vendor (Optional)</Label>
                  <Input 
                    id="vendor" 
                    value={formData.vendor}
                    onChange={(e) => setFormData({...formData, vendor: e.target.value})}
                    placeholder="e.g. Acme Plumbing" 
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Input 
                    id="description" 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="e.g. Fixed leaky faucet" 
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-stone-800 hover:bg-stone-700">
              {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Save Record
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
