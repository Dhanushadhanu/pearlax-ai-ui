import { useState } from 'react';
import { Save, Building2, Bell, Palette, Shield, Moon, Sun } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SettingsData {
  company: {
    name: string;
    timezone: string;
    dateFormat: string;
    currency: string;
  };
  notifications: {
    emailAlerts: boolean;
    pushNotifications: boolean;
    dailyReports: boolean;
    weeklyReports: boolean;
  };
  system: {
    autoRefresh: boolean;
    refreshInterval: number;
    sessionTimeout: number;
  };
  theme: {
    mode: 'light' | 'dark';
    colorScheme: 'blue' | 'green' | 'yellow' | 'red';
    fontSize: 'small' | 'medium' | 'large';
  };
}

const defaultSettings: SettingsData = {
  company: {
    name: 'QMS Factory',
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    currency: 'USD',
  },
  notifications: {
    emailAlerts: true,
    pushNotifications: true,
    dailyReports: true,
    weeklyReports: false,
  },
  system: {
    autoRefresh: true,
    refreshInterval: 30,
    sessionTimeout: 30,
  },
  theme: {
    mode: 'light',
    colorScheme: 'blue',
    fontSize: 'medium',
  },
};

export default function Settings() {
  const [settings, setSettings] = useLocalStorage<SettingsData>('qms-settings', defaultSettings);
  const { toast } = useToast();

  const handleSave = () => {
    // Apply theme settings to document
    applyThemeSettings(settings.theme);
    
    toast({
      title: 'Settings Saved',
      description: 'Your settings have been updated successfully.',
    });
  };

  const updateSettings = (section: keyof SettingsData, key: string, value: any) => {
    const newSettings = {
      ...settings,
      [section]: {
        ...settings[section],
        [key]: value,
      },
    };
    setSettings(newSettings);
    
    // Apply theme changes immediately
    if (section === 'theme') {
      applyThemeSettings(newSettings.theme);
    }
  };

  const applyThemeSettings = (theme: SettingsData['theme']) => {
    // Apply theme mode
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme.mode);
    
    // Apply color scheme
    document.documentElement.setAttribute('data-color-scheme', theme.colorScheme);
    
    // Apply font size
    document.documentElement.setAttribute('data-font-size', theme.fontSize);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure system preferences and company information"
        actions={
          <Button onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        }
      />

      <Tabs defaultValue="company" className="space-y-6">
        <TabsList className="grid w-full max-w-lg grid-cols-5">
          <TabsTrigger value="company" className="gap-2">
            <Building2 className="h-4 w-4 hidden sm:block" />
            Company
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4 hidden sm:block" />
            Alerts
          </TabsTrigger>
          <TabsTrigger value="theme" className="gap-2">
            <Palette className="h-4 w-4 hidden sm:block" />
            Theme
          </TabsTrigger>
          <TabsTrigger value="system" className="gap-2">
            <Palette className="h-4 w-4 hidden sm:block" />
            System
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4 hidden sm:block" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Company Settings */}
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Information
              </CardTitle>
              <CardDescription>
                Basic company details and regional settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={settings.company.name}
                    onChange={(e) => updateSettings('company', 'name', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={settings.company.timezone}
                    onValueChange={(value) => updateSettings('company', 'timezone', value)}
                  >
                    <SelectTrigger id="timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                      <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                      <SelectItem value="Europe/London">GMT (London)</SelectItem>
                      <SelectItem value="Asia/Tokyo">Japan Standard Time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="dateFormat">Date Format</Label>
                  <Select
                    value={settings.company.dateFormat}
                    onValueChange={(value) => updateSettings('company', 'dateFormat', value)}
                  >
                    <SelectTrigger id="dateFormat">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={settings.company.currency}
                    onValueChange={(value) => updateSettings('company', 'currency', value)}
                  >
                    <SelectTrigger id="currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                      <SelectItem value="JPY">JPY (¥)</SelectItem>
                      <SelectItem value="INR">INR (₹)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Configure how you receive alerts and reports
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Email Alerts</Label>
                  <p className="text-sm text-muted-foreground">Receive critical alerts via email</p>
                </div>
                <Switch
                  checked={settings.notifications.emailAlerts}
                  onCheckedChange={(checked) => updateSettings('notifications', 'emailAlerts', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Browser push notifications</p>
                </div>
                <Switch
                  checked={settings.notifications.pushNotifications}
                  onCheckedChange={(checked) => updateSettings('notifications', 'pushNotifications', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Daily Reports</Label>
                  <p className="text-sm text-muted-foreground">Receive daily summary reports</p>
                </div>
                <Switch
                  checked={settings.notifications.dailyReports}
                  onCheckedChange={(checked) => updateSettings('notifications', 'dailyReports', checked)}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Weekly Reports</Label>
                  <p className="text-sm text-muted-foreground">Receive weekly summary reports</p>
                </div>
                <Switch
                  checked={settings.notifications.weeklyReports}
                  onCheckedChange={(checked) => updateSettings('notifications', 'weeklyReports', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Theme Settings */}
        <TabsContent value="theme">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Theme Settings
              </CardTitle>
              <CardDescription>
                Customize the appearance of your application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Theme Mode */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Theme Mode</Label>
                  <p className="text-sm text-muted-foreground">Choose between light and dark themes</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant={settings.theme.mode === 'light' ? 'default' : 'outline'}
                    onClick={() => updateSettings('theme', 'mode', 'light')}
                    className="h-24 flex-col gap-2"
                  >
                    <Sun className="h-6 w-6" />
                    <span>Light</span>
                  </Button>
                  <Button
                    variant={settings.theme.mode === 'dark' ? 'default' : 'outline'}
                    onClick={() => updateSettings('theme', 'mode', 'dark')}
                    className="h-24 flex-col gap-2"
                  >
                    <Moon className="h-6 w-6" />
                    <span>Dark</span>
                  </Button>
                </div>
              </div>

              {/* Color Scheme */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Color Scheme</Label>
                  <p className="text-sm text-muted-foreground">Choose your preferred color palette</p>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {(['blue', 'green', 'yellow', 'red'] as const).map((color) => (
                    <button
                      key={color}
                      onClick={() => updateSettings('theme', 'colorScheme', color)}
                      className={`
                        h-16 rounded-lg border-2 transition-all
                        ${settings.theme.colorScheme === color 
                          ? 'border-primary ring-2 ring-primary/20' 
                          : 'border-border'
                        }
                        ${color === 'blue' && 'bg-blue-500 hover:bg-blue-600'}
                        ${color === 'green' && 'bg-green-500 hover:bg-green-600'}
                        ${color === 'yellow' && 'bg-yellow-500 hover:bg-yellow-600'}
                        ${color === 'red' && 'bg-red-500 hover:bg-red-600'}
                      `}
                      title={color.charAt(0).toUpperCase() + color.slice(1)}
                    />
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fontSize">Font Size</Label>
                  <p className="text-sm text-muted-foreground">Adjust the text size throughout the application</p>
                </div>
                <Select
                  value={settings.theme.fontSize}
                  onValueChange={(value: 'small' | 'medium' | 'large') => 
                    updateSettings('theme', 'fontSize', value)
                  }
                >
                  <SelectTrigger id="fontSize">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
                
                <div className="grid grid-cols-3 gap-4 pt-2">
                  <div className={`
                    p-4 rounded-lg border text-center
                    ${settings.theme.fontSize === 'small' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border'
                    }
                  `}>
                    <div className="text-sm font-medium">Small</div>
                    <div className="text-xs text-muted-foreground mt-1">A</div>
                  </div>
                  <div className={`
                    p-4 rounded-lg border text-center
                    ${settings.theme.fontSize === 'medium' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border'
                    }
                  `}>
                    <div className="text-base font-medium">Medium</div>
                    <div className="text-sm text-muted-foreground mt-1">A</div>
                  </div>
                  <div className={`
                    p-4 rounded-lg border text-center
                    ${settings.theme.fontSize === 'large' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border'
                    }
                  `}>
                    <div className="text-lg font-medium">Large</div>
                    <div className="text-base text-muted-foreground mt-1">A</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Settings */}
        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                System Preferences
              </CardTitle>
              <CardDescription>
                Configure system behavior and performance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto Refresh</Label>
                  <p className="text-sm text-muted-foreground">Automatically refresh dashboard data</p>
                </div>
                <Switch
                  checked={settings.system.autoRefresh}
                  onCheckedChange={(checked) => updateSettings('system', 'autoRefresh', checked)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="refreshInterval">Refresh Interval (seconds)</Label>
                  <Input
                    id="refreshInterval"
                    type="number"
                    value={settings.system.refreshInterval}
                    onChange={(e) => updateSettings('system', 'refreshInterval', parseInt(e.target.value))}
                    disabled={!settings.system.autoRefresh}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={settings.system.sessionTimeout}
                    onChange={(e) => updateSettings('system', 'sessionTimeout', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Manage security and access controls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg border bg-muted/50">
                <h4 className="font-medium mb-2">Role-Based Access Control</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  The system uses role-based access to control what users can see and do.
                </p>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between p-2 bg-card rounded">
                    <span className="font-medium text-destructive">Admin</span>
                    <span className="text-muted-foreground">Full system access</span>
                  </div>
                  <div className="flex justify-between p-2 bg-card rounded">
                    <span className="font-medium text-primary">Supervisor</span>
                    <span className="text-muted-foreground">Manage batches, approve operations</span>
                  </div>
                  <div className="flex justify-between p-2 bg-card rounded">
                    <span className="font-medium text-success">Operator</span>
                    <span className="text-muted-foreground">Run batches, record data</span>
                  </div>
                  <div className="flex justify-between p-2 bg-card rounded">
                    <span className="font-medium text-muted-foreground">Viewer</span>
                    <span className="text-muted-foreground">Read-only access</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}