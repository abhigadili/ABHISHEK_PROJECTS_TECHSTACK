import React, { useState, useEffect } from 'react';
import { Card, Select } from '@lm-org/rds';
import {
  MapPin,
  Store,
  Smartphone,
  Monitor,
  Globe,
  CheckCircle,
  ShoppingCart,
  CreditCard,
  Wifi,
  Building,
  Users,
  RotateCcw,
  Calculator,
  Settings,
  X
} from 'lucide-react';

interface TheChannelProps {}

const TheChannel: React.FC<TheChannelProps> = () => {
  const [channelType, setChannelType] = useState<string | null>(null);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [specificLocations, setSpecificLocations] = useState<string[]>([]);
  const [isLoadingRightSection, setIsLoadingRightSection] = useState(false);

  // Simulate loading when channelType changes
  useEffect(() => {
    if (channelType) {
      setIsLoadingRightSection(true);
      const timer = setTimeout(() => {
        setIsLoadingRightSection(false);
      }, 800); // 800ms loading time

      return () => clearTimeout(timer);
    }
  }, [channelType]);

  // Reset functions for channel configuration
  const resetChannelType = () => {
    setChannelType(null);
  };

  const resetSpecificChannels = () => {
    setSelectedChannels([]);
  };

  const resetLocationBased = () => {
    setSpecificLocations([]);
  };

  // Functions to remove individual selections
  const removeChannel = (channelId: string) => {
    setSelectedChannels(prev => prev.filter(id => id !== channelId));
  };

  const removeLocation = (locationId: string) => {
    setSpecificLocations(prev => prev.filter(id => id !== locationId));
  };

  const channelTypes = [
    {
      id: 'all-channels',
      title: 'All Locations',
      description: 'Allow the promotion to be used across all available locations',
      icon: <Globe className="w-6 h-6" />,
      tags: ['Universal', 'Multi-Location']
    },
    {
      id: 'specific-channels',
      title: 'Specific Locations',
      description: 'Choose which locations the promotion can be used on',
      icon: <MapPin className="w-6 h-6" />,
      tags: ['Selective', 'Targeted']
    },
    {
      id: 'location-based',
      title: 'Location Based',
      description: 'Restrict promotion to specific physical locations or regions',
      icon: <Building className="w-6 h-6" />,
      tags: ['Geographic', 'Store Specific']
    }
  ];

  const availableChannels = [
    { 
      id: 'online-store', 
      name: 'Online Store', 
      description: 'E-commerce website',
      icon: <Monitor className="w-5 h-5" />,
      count: '12,450 transactions/month'
    },
    { 
      id: 'mobile-app', 
      name: 'Mobile App', 
      description: 'iOS and Android applications',
      icon: <Smartphone className="w-5 h-5" />,
      count: '8,200 transactions/month'
    },
    { 
      id: 'physical-stores', 
      name: 'Physical Stores', 
      description: 'In-store purchases',
      icon: <Store className="w-5 h-5" />,
      count: '15,600 transactions/month'
    },
    { 
      id: 'pos-terminals', 
      name: 'POS Terminals', 
      description: 'Point of sale systems',
      icon: <CreditCard className="w-5 h-5" />,
      count: '22,100 transactions/month'
    },
    { 
      id: 'kiosks', 
      name: 'Self-Service Kiosks', 
      description: 'Automated kiosk systems',
      icon: <ShoppingCart className="w-5 h-5" />,
      count: '3,400 transactions/month'
    },
    { 
      id: 'call-center', 
      name: 'Call Center', 
      description: 'Phone and chat support',
      icon: <Wifi className="w-5 h-5" />,
      count: '1,800 transactions/month'
    }
  ];

  const locations = [
    { id: 'all-stores', name: 'All Store Locations', count: '45 stores' },
    { id: 'major-cities', name: 'Major Cities Only', count: '12 cities' },
    { id: 'specific-regions', name: 'Specific Regions', count: 'Custom selection' },
    { id: 'flagship-stores', name: 'Flagship Stores', count: '8 stores' }
  ];

  const handleChannelToggle = (channelId: string) => {
    setSelectedChannels(prev => 
      prev.includes(channelId) 
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    );
  };


  return (
    <div className="flex h-full">
      {/* Left Panel - Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">Locations</h1>
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">
              Define the location or platform where the transaction must occur
            </p>
          </div>
        </div>

        {/* Channel Type Selection */}
        <div className="space-y-4 w-full">
          <h2 className="text-lg text-[--md-sys-color-on-surface]">
            Location Type
          </h2>
          <div className="flex flex-wrap gap-4">
            {channelTypes.map((type) => (
              <Card
                key={type.id}
                className={`w-80 p-4 cursor-pointer transition-all duration-200 group ${
                  channelType === type.id
                    ? 'border-2 border-[--md-sys-color-primary] bg-[--md-sys-color-surface] ring-[--md-sys-color-primary] shadow-lg'
                    : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                }`}
                onClick={() => setChannelType(type.id)}
              >
                <div className="flex flex-col gap-2 h-full">
                  {/* Header with Icon, Title, and Selection Indicator */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                        channelType === type.id 
                          ? 'bg-[--md-sys-color-primary]' 
                          : 'bg-[--md-sys-color-primary-container] group-hover:bg-[--md-sys-color-primary]'
                      }`}>
                        <div className={`transition-colors duration-200 ${
                          channelType === type.id 
                            ? 'text-white' 
                            : 'text-[--md-sys-color-primary] group-hover:text-white'
                        }`}>
                          {type.icon}
                        </div>
                      </div>
                      <h4 className={`text-sm font-bold leading-tight ${
                        channelType === type.id 
                          ? 'text-[--md-sys-color-on-primary-container]' 
                          : 'text-[--md-sys-color-on-surface]'
                      }`}>
                        {type.title}
                      </h4>
                    </div>
                    {channelType === type.id && (
                      <div className="flex items-center gap-1 text-[--md-sys-color-on-primary-container]">
                        <div className="w-1.5 h-1.5 rounded-full bg-[--md-sys-color-primary]"></div>
                        <span className="text-xs font-medium">Selected</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Description */}
                  <div className="flex-1">
                    <p className={`text-xs leading-relaxed mb-2 ${
                      channelType === type.id 
                        ? 'text-[--md-sys-color-on-primary-container]' 
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      {type.description}
                    </p>
                    
                  </div>

                  {/* Tags - Compact with Icons - Aligned to bottom */}
                  <div className="flex flex-wrap gap-1 mt-auto">
                    {type.tags.map((tag, index) => (
                      <div key={index} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs ${
                        index === 0 ? 'border-green-200 bg-green-50 text-green-700' : 'border-blue-200 bg-blue-50 text-blue-700'
                      }`}>
                        {type.id === 'all-channels' ? <Globe className="w-3 h-3" /> :
                         type.id === 'specific-channels' ? <MapPin className="w-3 h-3" /> :
                         <Building className="w-3 h-3" />}
                        <span>{tag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Configuration */}
      <div className="w-96 border-l border-[--md-sys-color-outline-variant] p-6 flex flex-col">
        {!channelType ? (
          <div className="flex-1 flex">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-[--md-sys-color-surface-container] rounded-full flex items-center justify-center mx-auto">
                <MapPin className="w-8 h-8 text-[--md-sys-color-on-surface-variant]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-2">
                  Select Channel Type
                </h3>
                <p className="text-sm text-[--md-sys-color-on-surface-variant] max-w-xs">
                  Choose a channel type from the left panel to see configuration options and summary.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {isLoadingRightSection ? (
            <div className="space-y-6">
            {/* Configuration Summary Skeleton */}
            <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                <div className="ml-auto">
                  <div className="w-2 h-2 bg-gray-200 rounded-full animate-pulse"></div>
                </div>
              </div>
              
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-gray-200 rounded-full animate-pulse"></div>
                      <div className="h-3 w-20 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                    <div className="h-3 w-16 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips Section Skeleton */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
              </div>
              <div className="space-y-2 ml-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-gray-200 rounded-full animate-pulse mt-1.5"></div>
                    <div className="h-3 w-full bg-gray-200 rounded animate-pulse"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          ) : (
            <div className="flex-1 space-y-6">
            {/* Information Sections */}
            {channelType === 'all-channels' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Globe className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-blue-800">Universal Access</h4>
                    <p className="text-xs text-blue-700">Available across all locations</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-blue-700 leading-relaxed">
                    This promotion will be available across all locations including online store, mobile app, 
                    physical stores, POS terminals, kiosks, and call center.
                  </p>
                  <div className="flex items-start gap-2 p-3 bg-blue-100 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-700">
                      <strong>Coverage:</strong> Total monthly transaction volume: ~63,550 transactions across all locations
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Configuration Forms */}
            {channelType === 'specific-channels' && (
              <div className="space-y-8">
                {/* Reset Button */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                    Channel Configuration
                  </h3>
                  <button
                    onClick={resetSpecificChannels}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                    title="Reset channel selections"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                </div>

                {/* Channel Selection */}
                <Select
                  id="channel-selection"
                  label="Select Locations"
                  value={selectedChannels}
                  onChange={(value) => setSelectedChannels(Array.isArray(value) ? value : [value])}
                  options={availableChannels.map(channel => ({
                    value: channel.id,
                    label: channel.name,
                    icon: channel.icon
                  }))}
                  placeholder="Select locations"
                  className="w-full"
                  multiple
                  searchable
                />

                {/* Selected Locations Chips */}
                {selectedChannels.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium text-[--md-sys-color-on-surface]">Selected Locations</h4>
                      <div className="flex items-center justify-center w-5 h-5 bg-[--md-sys-color-primary] text-white rounded-full">
                        <span className="text-xs font-semibold">{selectedChannels.length}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedChannels.map(channelId => {
                        const channel = availableChannels.find(c => c.id === channelId);
                        return (
                          <div
                            key={channelId}
                            className="flex items-center gap-1 px-2 py-1 bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface] rounded-xl border border-[--md-sys-color-outline-variant]"
                          >
                            <span className="text-xs font-medium">{channel?.name}</span>
                            <button
                              onClick={() => removeChannel(channelId)}
                              className="flex items-center justify-center w-4 h-4 rounded-full hover:bg-[--md-sys-color-primary] hover:text-white transition-colors duration-200"
                              title="Remove location"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {channelType === 'location-based' && (
              <div className="space-y-8">
                {/* Reset Button */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                    Location Configuration
                  </h3>
                  <button
                    onClick={resetLocationBased}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                    title="Reset location selection"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                </div>

                {/* Location Selection */}
                <Select
                  id="location-selection"
                  label="Select Locations"
                  value={specificLocations}
                  onChange={(value) => setSpecificLocations(Array.isArray(value) ? value : [value])}
                  options={locations.map(location => ({
                    value: location.id,
                    label: location.name,
                    icon: <Building className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                  }))}
                  placeholder="Select locations"
                  className="w-full"
                  multiple
                  searchable
                />

                {/* Selected Locations Chips */}
                {specificLocations.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium text-[--md-sys-color-on-surface]">Selected Locations</h4>
                      <div className="flex items-center justify-center w-5 h-5 bg-[--md-sys-color-primary] text-white rounded-full">
                        <span className="text-xs font-semibold">{specificLocations.length}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {specificLocations.map(locationId => {
                        const location = locations.find(l => l.id === locationId);
                        return (
                          <div
                            key={locationId}
                            className="flex items-center gap-1 px-2 py-1 bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface] rounded-md border border-[--md-sys-color-outline-variant]"
                          >
                            <span className="text-xs font-medium">{location?.name}</span>
                            <button
                              onClick={() => removeLocation(locationId)}
                              className="flex items-center justify-center w-4 h-4 rounded-full hover:bg-[--md-sys-color-error] hover:text-white transition-colors duration-200"
                              title="Remove location"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Location Information */}
                <div className="p-3 bg-[--md-sys-color-tertiary-container] rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-[--md-sys-color-on-tertiary-container]" />
                    <h5 className="text-sm font-medium text-[--md-sys-color-on-tertiary-container]">
                      Geographic Targeting
                    </h5>
                  </div>
                  <p className="text-xs text-[--md-sys-color-on-tertiary-container]">
                    Location-based promotions help drive foot traffic to specific stores and 
                    optimize regional marketing efforts.
                  </p>
                </div>
              </div>
            )}

          </div>
          )}

          {/* Enhanced Configuration Summary - Sticky to bottom - Only show when not loading and not all-channels */}
          {!isLoadingRightSection && channelType !== 'all-channels' && (
          <div className="p-4 rounded-lg border border-[--md-sys-color-primary] shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                <Calculator className="w-3 h-3 text-white" />
              </div>
              <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Summary</h4>
              <div className="ml-auto">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            
            <div className="space-y-3">
              {/* Channel Type */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                    <Settings className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Channel Type</span>
                </div>
                <span className="text-xs font-semibold text-[--md-sys-color-primary]">
                  {channelTypes.find(t => t.id === channelType)?.title || 'Not Selected'}
                </span>
              </div>

              {/* Selected Channels */}
              {channelType === 'specific-channels' && selectedChannels.length > 0 && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                      <MapPin className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Selected Channels</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-blue-600">{selectedChannels.length} selected</span>
                    <CheckCircle className="w-3 h-3 text-green-500" />
                  </div>
                </div>
              )}

              {/* Selected Locations */}
              {channelType === 'location-based' && specificLocations.length > 0 && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <Building className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Selected Locations</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-green-600">
                      {specificLocations.length} selected
                    </span>
                    <CheckCircle className="w-3 h-3 text-green-500" />
                  </div>
                </div>
              )}
            </div>
          </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};

export default TheChannel;
