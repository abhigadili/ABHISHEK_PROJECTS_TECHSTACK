import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Select,
  Toast,
  ProgressIndicator
} from '@lm-org/rds';
import { useSidenav } from '../../../contexts/SidenavContext';
import { useAuth, useAlert, useMember} from '@/hooks';

interface DefaultSiteProps {}

const DefaultSite: React.FC<DefaultSiteProps> = () => {
  const [userExt, setUserExt] = useState<any>(null)
  const [properties, setProperties] = useState<any[]>([])
  const [selectedProperty, setSelectedProperty] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [disableDropdown, setDisableDropdown] = useState<boolean>(false)
  const [currentDefaultSite, setCurrentDefaultSite] = useState<string>('None')
  const [loading, setLoading] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string>('')

  const { updateUser, fetchUserIfNeeded } = useAuth();
  const { getLocations } = useMember();
  const { closeSidenav } = useSidenav();
  const { errorAlert, successAlert, infoAlert } = useAlert();

  useEffect(() => {
    const fetchUserData = async () => {
      const getExtDtls: any = await fetchUserIfNeeded(true);
      if (getExtDtls && Object.keys(getExtDtls).length > 0) {
        setUser(getExtDtls);
        const userDetailsExt = getExtDtls['ext'];
        setUserExt(userDetailsExt);
        await fetchProperties(userDetailsExt);
      }
    };
    fetchUserData();
  }, []);

  const fetchProperties = async (userDetailsExt: any) => {
    try {
      setLoading(true)
      const params = {
        query: JSON.stringify({
          'ext.type': 'Site',
          'ext.siteId': {
            $in: userDetailsExt?.siteAccess || []
          }
        }),
        sort: '{"ext.siteName":1}'
      };
      
      const fetchedProperties = await getLocations(params);
      setProperties(fetchedProperties || []);

      const currentDefaultSiteIndex = fetchedProperties.findIndex(
        (x: any) => x.ext?.siteId === (userDetailsExt && userDetailsExt.defaultSiteId)
      );

      if (currentDefaultSiteIndex > -1) {
        const currentSite = fetchedProperties[currentDefaultSiteIndex]
        setCurrentDefaultSite(currentSite?.ext?.siteName || 'None')
        const updatedProperties = [...fetchedProperties]
        updatedProperties.splice(currentDefaultSiteIndex, 1)
        setProperties(updatedProperties)
      } else {
        setCurrentDefaultSite('None')
      }

      if (fetchedProperties.length > 0) {
        setSelectedProperty(fetchedProperties[0])
      }
    } catch (err: any) {
      setErrorMessage(err.errorMessage || 'Unable to fetch Locations')
      errorAlert(err.errorMessage || 'Unable to fetch Locations')
    } finally {
      setLoading(false)
    }
  }

  const closeSideNav = () => {
    closeSidenav()
  }

  const setDefaultSite = async () => {
    const defaultSiteId = selectedProperty?.ext?.siteId
    if (defaultSiteId) {
      if (userExt?.defaultSiteId === defaultSiteId) {
        infoAlert('Cannot give same default Site Id')
        return
      }

      const updatedUserExt = {
        ...userExt,
        defaultSiteId
      }

      try {
        setLoading(true)
        const params = {
          ext: updatedUserExt
        }
        await updateUser(params, user._id)
        successAlert('Updated user default site Id successfully');
      } catch (err: any) {
        setErrorMessage(err.errorMessage || 'Unable to update the user')
        errorAlert(err.errorMessage || 'Unable to update the user')
      } finally {
        setLoading(false)
        closeSidenav()
      }
    } else {
      setErrorMessage('No SiteId for given Site')
      errorAlert('No SiteId for given Site')
      closeSidenav()
    }
  }

  if (loading && !properties.length) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
        <ProgressIndicator
          type="circular"
          size="md"
          showLabel={false}
          color="primary"
        />
        <Typography variant="label-medium" as="h6" className="mt-2">Loading properties...</Typography>
      </Box>
    )
  }

  return (
    <Box>

      {/* Content */}
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {errorMessage && (
          <Toast type="error" message={errorMessage} onClose={() => setErrorMessage('')}>
          </Toast>
        )}

        <TextField
          id="txtCurrentDefaultSite"
          label="Current Default Site"
          value={currentDefaultSite}
          disabled
          fullWidth
        />

        <Select
          id="default-site-select"
          label="Select New Default Site"
          value={selectedProperty?._id || ''}
          onChange={(value) => {
            const selected = properties.find(p => p._id === value)
            setSelectedProperty(selected)
          }}
          disabled={disableDropdown || loading}
          options={properties.map((option) => ({
            value: option._id,
            label: option.ext?.siteName || ''
          }))}
          className="w-full"
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
          <Button onClick={closeSideNav} variant="outlined" disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={setDefaultSite}
            variant="filled"
            color="primary"
            disabled={loading || !selectedProperty}
          >
            {loading ? (
              <ProgressIndicator
                type="circular"
                size="sm"
                showLabel={false}
                color="primary"
              />
            ) : 'Submit'}
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export default DefaultSite

