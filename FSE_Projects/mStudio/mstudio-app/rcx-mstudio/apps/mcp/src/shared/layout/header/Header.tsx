// import React, { useState, useEffect, useRef } from 'react'
// import {
//   AppBar,
//   Box,
//   Paper,
//   Button,
//   Typography
// } from '@lm-org/rds'
// import { useNavigate } from 'react-router-dom'
// import { useAuth } from '../../../hooks/useAuth'
// import { useMemberAccount } from '../../../hooks/useMemberAccount'
// import { useReport } from '../../../hooks/useReport'
// import { useSidenav } from '../../../contexts/SidenavContext'
// import { useUiConfig } from '../../../hooks/useUiConfig'
// import { useAlert } from '../../../hooks/useAlert'
// import ChangePassword from '../../../components/core/ChangePassword'
// import DefaultSite from '../../../components/account/default-site/DefaultSite'
// import { Chip, Menu, MenuItem } from '@mui/material'

// interface HeaderProps { }

// const Header: React.FC<HeaderProps> = () => {
//   const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
//   const [reportsAnchorEl, setReportsAnchorEl] = useState<null | HTMLElement>(null)
//   const menuRef = useRef<HTMLDivElement>(null)
//   const reportsMenuRef = useRef<HTMLDivElement>(null)
//   const [username, setUsername] = useState<string>('')
//   const [oktaEnabled, setOktaEnabled] = useState<boolean>(false)
//   const [entities, setEntities] = useState<any[]>([])
//   const [enableSiteSwitch, setEnableSiteSwitch] = useState<boolean>(false)
//   const [headerDropDownFields, setHeaderDropDownFields] = useState<any[]>([])
//   const [permissions, setPermissions] = useState<any>({})
//   const [logoutCalled, setLogoutCalled] = useState<boolean>(false)

//   const navigate = useNavigate()
//   const { getUser, logoutUser, fetchServerInfo } = useAuth()
//   const { fetchReportItems } = useReport()
//   const { openSidenav, setSidenavContent } = useSidenav()
//   const { importConfig } = useUiConfig()
//   const { errorAlert } = useAlert()
//   const { getUserPermissions, pathPermissionMap, isAllowed } = useMemberAccount()

//   const userExt = getUser('ext')
//   const disableHeader = sessionStorage.getItem('embedded') !== 'true'

//   useEffect(() => {
//     const initialize = async () => {
//       // Import config
//       const config = await importConfig()
//       const fields = (config && config['header'] && config['header']['fields']) || []
//       setHeaderDropDownFields(fields)

//       // Set Okta status
//       const oktaStatus = sessionStorage.getItem('oktaEnabled') === 'true'
//       setOktaEnabled(oktaStatus)
//       setUsername(oktaStatus ? sessionStorage.getItem('RCX_username') || '' : sessionStorage.getItem('user') || '')

//       // Get server info
//       const sinfo = await fetchServerInfo()
//       const siteSwitchEnabled = (sinfo && sinfo.SPECIAL_FLAGS && sinfo.SPECIAL_FLAGS.indexOf('siteSwitchEnable') !== -1) || false
//       setEnableSiteSwitch(siteSwitchEnabled)

//       // Fetch report items
//       try {
//         const reportData = await fetchReportItems()
//         setEntities(reportData || [])
//       } catch (error) {
//         console.error('Error fetching reports:', error)
//       }

//       // Get permissions
//       try {
//         const perms = await getUserPermissions()
//         setPermissions(perms)
//         await checkMCPPerms(perms)
//       } catch (error) {
//         console.error('Error fetching permissions:', error)
//       }
//     }

//     initialize()
//   }, [])

//   const checkMCPPerms = async (perms: any) => {
//     const hasMainUIPermission = await isAllowed(pathPermissionMap['main-ui'])
//     if (!hasMainUIPermission) {
//       if (logoutCalled) return
//       setLogoutCalled(true)
//       const errorMessage = 'You do not have access to Member Care Portal UI.' +
//         ' Please contact your system administrator for further support'
//       errorAlert(errorMessage)
//       setTimeout(() => {
//         logoutUser()
//       }, 1000)
//     }
//   }

//   const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
//     setAnchorEl(event.currentTarget)
//   }

//   const handleMenuClose = () => {
//     setAnchorEl(null)
//   }

//   const handleReportsMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
//     setReportsAnchorEl(event.currentTarget)
//   }

//   const handleReportsMenuClose = () => {
//     setReportsAnchorEl(null)
//   }

//   const openChangePassword = () => {
//     setSidenavContent(<ChangePassword />)
//     openSidenav()
//     handleMenuClose()
//   }

//   const openDefaultSite = () => {
//     setSidenavContent(<DefaultSite />)
//     openSidenav()
//     handleMenuClose()
//   }

//   const handleLogout = () => {
//     handleMenuClose()
//     logoutUser()
//   }

//   const handleHeaderClick = (param: string) => {
//     if (param === 'File Uploads') {
//       navigate('/file-uploads')
//     }
//   }

//   const handleNavigation = (path: string, entity?: any) => {
//     if (path) {
//       navigate(path, { state: entity })
//     }
//     handleMenuClose()
//   }

//   const showSiteSwitch = (): boolean => {
//     const hasUpdatePermission = (permissions && permissions.MyAccount && permissions.MyAccount.update) || false
//     return hasUpdatePermission && enableSiteSwitch && userExt && userExt.siteAccess && userExt.siteAccess.length > 1
//   }

//   const hasPermission = (path: string, type: string = 'read'): boolean => {
//     const model = pathPermissionMap[path]
//     return !!(permissions[model] && permissions[model][type])
//   }

//   if (!disableHeader) {
//     return null
//   }

//   return (
//     <AppBar position="static" elevation={0} className="appbar-header">
//       <div className="flex items-center justify-between w-full">
//         <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer', flexShrink: 0 }} onClick={() => navigate('/dashboard')} >
//           <img src="src/assets/images/reactor_cx_logo.png" alt="ReactorCX Member Portal" title="ReactorCX Member Portal"
//             className="h-auto max-h-[35px] w-auto"
//           />
//           <Box className="h-[35px] w-[1px] bg-[#e5e7eb]" />
//           <Typography variant="label-large" as="h6" className="header-title-color">Member Care Portal</Typography>
//         </Box>

//         <Box>
//           <Chip
//             label={
//               <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                 <span>{username}</span>
//                 <span className="mdi mdi-chevron-down mdi-18px"></span>
//               </Box>
//             }
//             onClick={handleMenuOpen}
//             sx={{ cursor: 'pointer' }}
//           />

//           {/* Main Menu */}
//           <Menu
//             anchorEl={anchorEl}
//             open={Boolean(anchorEl)}
//             onClose={handleMenuClose}
//           >
//             {!oktaEnabled && (
//               <MenuItem onClick={openChangePassword}>
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//                   <span className="mdi mdi-lock-reset mdi-18px"></span>
//                   <span>Change Password</span>
//                 </Box>
//               </MenuItem>
//             )}

//             {showSiteSwitch() && (
//               <MenuItem onClick={openDefaultSite}>
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//                   <span className="mdi mdi-map-marker mdi-18px"></span>
//                   <span>Default Site</span>
//                 </Box>
//               </MenuItem>
//             )}

//             {hasPermission('reports') && entities.length > 0 && (
//               <MenuItem onMouseEnter={handleReportsMenuOpen}>
//                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//                   <span className="mdi mdi-chart-arc mdi-18px"></span>
//                   <span>Reports</span>
//                 </Box>
//               </MenuItem>
//             )}

//             {headerDropDownFields.map((field: any) => (
//               hasPermission(field.permCheck) && (
//                 <MenuItem key={field.name} onClick={() => handleHeaderClick(field.name)}>
//                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//                     <span className={field.icon}></span>
//                     <span>{field.name}</span>
//                   </Box>
//                 </MenuItem>
//               )
//             ))}

//             <MenuItem onClick={handleLogout}>
//               <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//                 <span className="mdi mdi-power mdi-18px"></span>
//                 <span>Logout</span>
//               </Box>
//             </MenuItem>
//           </Menu>

//           {/* Reports Submenu */}
//           {entities.length > 0 && (
//             <Menu
//               anchorEl={reportsAnchorEl}
//               open={Boolean(reportsAnchorEl)}
//               onClose={handleReportsMenuClose}
//               anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
//               transformOrigin={{ vertical: 'top', horizontal: 'left' }}
//             >
//               {entities.map((entity: any) => (
//                 <MenuItem
//                   key={entity.name}
//                   onClick={() => handleNavigation('./reports', entity)}
//                 >
//                   {entity.name}
//                 </MenuItem>
//               ))}
//             </Menu>
//           )}
//         </Box>

//       </div>
//     </AppBar>
//   )
// }

// export default Header

