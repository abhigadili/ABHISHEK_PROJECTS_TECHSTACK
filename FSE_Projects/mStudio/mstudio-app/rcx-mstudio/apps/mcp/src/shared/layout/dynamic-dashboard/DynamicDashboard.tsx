import React, { useState, useEffect } from 'react'
import {
  Box,
  Card,
  Avatar,
  Paper,
  Switch,
  Tooltip,
  Typography,
  Button
} from '@lm-org/rds'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material'
import { Edit as EditIcon, OpenInNew as OpenInNewIcon, ContentCopy as ContentCopyIcon, ArrowForward as ArrowForwardIcon } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import lodash from 'lodash'
import moment from 'moment'
import { useAlert } from '../../../hooks/useAlert'
import { useMember } from '../../../hooks/useMember'
import { useUiConfig } from '../../../hooks/useUiConfig'
import { useMemberAccount } from '../../../hooks/useMemberAccount'
import { useDynamicPipe } from '../../../hooks/useDynamicPipe'
import DialogBox from '../dialog-box/DialogBox'
import DynamicTable from '../dynamic-table/DynamicTable'

interface DynamicDashboardProps {
  config?: any
  rows?: any
  recordConfig?: any
  handlers?: any
  permissions?: any
}

const DynamicDashboard: React.FC<DynamicDashboardProps> = ({
  config,
  rows,
  recordConfig,
  handlers,
  permissions
}) => {
  const [uicfg, setUicfg] = useState<any>(null)
  const [data, setData] = useState<any>(null)
  const [showLinkedMember, setShowLinkedMember] = useState<boolean>(false)
  const [memberIsLinked, setMemberIsLinked] = useState<boolean>(false)
  const [memberId, setMemberId] = useState<any>(null)
  const [allPermissions, setAllPermissions] = useState<any>({})
  const [handler, setHandler] = useState<any>(null)
  const [showMemberEditButton, setShowMemberEditButton] = useState<boolean>(false)
  const [editDialogOpen, setEditDialogOpen] = useState<boolean>(false)
  const [editDialogConfig, setEditDialogConfig] = useState<any>(null)
  const [noteDialogOpen, setNoteDialogOpen] = useState<boolean>(false)
  const [noteDialogData, setNoteDialogData] = useState<any>(null)

  const { memberActivity } = useMember()
  const { successAlert, errorAlert } = useAlert()
  const { getListViewConfig, getEnrollForm } = useUiConfig()
  const { userPermissions, pathPermissionMap } = useMemberAccount()
  const pipeService = useDynamicPipe()
  const navigate = useNavigate()

  useEffect(() => {
    const initializeDashboard = async () => {
      setUicfg(config?.data)
      setData(rows)
      setHandler({
        getFieldValue: getFieldValue.bind(null)
      })

      try {
        const accountSummaryConfig = await getListViewConfig('account-summary')
        setShowMemberEditButton(accountSummaryConfig?.['showEditButton'] || false)
      } catch (error) {
        console.error('Error loading account summary config:', error)
      }
    }

    initializeDashboard()
  }, [config, rows])

  useEffect(() => {
    if (!rows) return
    
    setMemberId(rows._id)
    const showLinked = rows?.tableData?.showLinkedMember || false
    const isLinked = rows?.tableData?.memberIsLinked || false
    setShowLinkedMember(showLinked)
    setMemberIsLinked(isLinked)

    // Only filter purses if uicfg is available
    if (rows?.tableData && uicfg) {
      const purses = rows.tableData.memberPurses
      const purseBalancesConfig = uicfg?.[1]?.find((cfg: any) => cfg.key === 'purseBalances')
      const pursesToShow = purseBalancesConfig?.pursesToShow || []
      
      if (purses && pursesToShow.length > 0) {
        // Create a copy instead of mutating rows - filter purses based on pursesToShow
        // IMPORTANT: Preserve all tableData properties including notes
        const filteredPurses = purses.filter((purse: any) => pursesToShow.includes(purse.name))
        setData({
          ...rows,
          tableData: {
            ...rows.tableData,
            memberPurses: filteredPurses
            // Notes and other properties are preserved via spread operator above
          }
        })
      } else {
        // If no pursesToShow filter, show all purses
        setData(rows)
      }
    } else {
      setData(rows)
    }

    getMemberPermissions()
  }, [rows, uicfg])

  useEffect(() => {
    getMemberPermissions()
  }, [userPermissions, permissions])

  const getMemberPermissions = () => {
    // Prioritize permissions prop over userPermissions from store
    if (userPermissions && Object.keys(userPermissions).length) {
      setAllPermissions(userPermissions)
    }
  }

  const generateUrl = (redirectTo: string, id: string = memberId) => {
    return `/mcp/account/${id}/${redirectTo}`
  }

  const isAllowed = (path: string, type: string = 'read'): boolean => {
    if (!type) {
      type = 'read'
    }
    const model = pathPermissionMap?.[path]
    return !!(model && allPermissions[model] && allPermissions[model][type])
  }

  const redirectUrl = (memberIdToUse: string) => {
    const modurl = window.location.href.split(data._id).join(memberIdToUse)
    window.open(modurl)
  }

  const getValue = (path: string, data: any, preset: any = ''): any => {
    const value = path && path.split('.').reduce((o, i) => o ? o[i] : o, data)
    return value || value === 0 ? value : preset
  }

  const getExtraFieldValues = (extraFieldValues: string[], data: any): string => {
    const extraValues = extraFieldValues.map(value => getValue(value, data))
    const value = extraValues.reduce((value, nextValue) => {
      value = value && nextValue ? value + ', ' : value
      return value + nextValue
    })
    return value !== undefined ? value : ''
  }

  const getFieldValue = (data: any, property: any): any => {
    // Check if property has a direct value (not from data)
    if (property.value) {
      return property.value
    }
    if (property.handler && handlers?.[property.handler]) {
      return handlers[property.handler](data, data[property.field], property.field, property)
    }
    let value = getValue(property.field, data, property.default)
    if (property.append) {
      const extraValues = getExtraFieldValues(property.append, data)
      value = extraValues ? value + ', ' + extraValues : value
    }
    if (property.dateCond) {
      if (moment(value).utc().year() >= property.dateCond) {
        value = property.default
      }
    }
    
    // Check if this is a tier status date field and if date is invalid
    const isTierDateField = property.field && (
      property.field.includes('requalsOn') || 
      property.field.includes('achievedOn')
    )
    
    if (value !== property.default && property.pipe) {
      const pipeMethod = (pipeService as any)[property.pipe]
      if (pipeMethod) {
        const originalValue = value
        value = pipeMethod(value, property, data)
        
        // If date is invalid and it's a tier status field, show "Never"
        if (isTierDateField) {
          const isInvalidDate = value === 'Invalid date' || 
                               value === 'Invalid Date' || 
                               (typeof value === 'string' && value.toLowerCase().includes('invalid')) ||
                               (originalValue && !moment(originalValue).isValid())
          
          if (isInvalidDate) {
            value = 'Never'
          }
        }
      }
    } else if (isTierDateField && value !== property.default && value !== 'Never') {
      // Check if date is invalid even without pipe
      if (value && !moment(value).isValid()) {
        value = 'Never'
      }
    }
    
    return value
  }

  const copyValue = (element: any, data: any) => {
    const value = getFieldValue(data, element)
    navigator.clipboard.writeText(value)
    successAlert(element.label + ' Copied')
  }

  const callHandler = (type: string, cfg: any, event: any) => {
    if (type === 'toggle' && handlers?.[cfg.toggleHandler]) {
      const checked = event?.checked !== undefined ? event.checked : event?.target?.checked
      handlers[cfg.toggleHandler](checked, cfg.pursesToShow)
    }
  }

  const canShow = (cfg: any): boolean => {
    if (!cfg.showBasedOn) {
      return true
    }
    // Check if showBasedOn is a permissions path
    if (cfg.showBasedOn.startsWith('permissions.')) {
      const permissionPath = cfg.showBasedOn.replace('permissions.', '')
      let hasPermission = lodash.get(permissions, permissionPath)
      
      // Also check alternative permission paths (notes vs mcpNotes)
      if (!hasPermission && permissionPath === 'notes.read') {
        hasPermission = lodash.get(permissions, 'mcpNotes.read')
      }
      
      // Return true if permission exists and is truthy
      return !!hasPermission
    }
    // Otherwise check in data
    return lodash.get(data, cfg.showBasedOn) ? true : false
  }

  const canShowMemberEditButton = (editIcon: boolean): boolean => {
    return editIcon && showMemberEditButton && permissions && permissions.member && permissions.member.update && permissions.mcpEditMember && permissions.mcpEditMember.update
  }

  const editMemberDetails = async () => {
    try {
      const mefconfig = await getEnrollForm()
      setEditDialogConfig({
        header: 'Member Details Edit',
        viewType: 'form',
        config: mefconfig,
        handlers: handler,
        create: false,
        data: { ...data, ...(data?.ext || {}) }
      })
      setEditDialogOpen(true)
    } catch (error) {
      console.error('Error opening member edit dialog:', error)
      errorAlert('Error opening member edit dialog')
    }
  }

  const handleEditDialogClose = () => {
    setEditDialogOpen(false)
    if (handlers?.fetchMemberinfo) {
      handlers.fetchMemberinfo()
    }
  }

  const openDialog = (element: any, config: any) => {
    if (config.field === 'note') {
      const value = element.note
      setNoteDialogData({
        header: config.label,
        data: value
      })
      setNoteDialogOpen(true)
    }
  }

  const storeTierFilter = (tierFilter: any) => {
    sessionStorage.setItem('tierFilter', tierFilter)
  }

  // const iconMap: Record<string, string> = {
  //   'assets/images/customer-information.svg': require('../../../assets/images/customer-information.svg'),
  //   'assets/images/account-information.svg': require('../../../assets/images/account-information.svg'),
  //   'assets/images/additional-contact-information.svg': require('../../../assets/images/additional-contact-information.svg'),
  //   'assets/images/purse-balances.svg': require('../../../assets/images/purse-balances.svg'),
  //   'assets/images/tier-status.svg': require('../../../assets/images/tier-status.svg'),
  //   'assets/images/recent-notes.svg': require('../../../assets/images/recent-notes.svg'),
  //   'assets/images/linked-members.svg': require('../../../assets/images/linked-members.svg'),
  // };

  const isMdiIcon = (icon: string): boolean => {
    return !!icon && icon.startsWith('mdi-');
  }

  const getIconUrl = (iconPath: string): string => {
    if (!iconPath) {
      return '';
    } else if (iconPath.startsWith('/')) {
      return iconPath;
    } else if (iconPath.startsWith('assets/')) {
      return staticAssetsByUrl(iconPath);
    } else if (iconPath.includes('/')) {
      return iconPath;
    }

    return `assets/images/${iconPath}`;
  }

  const staticAssetsByUrl = (iconPath: string) =>{
    if(iconPath.includes('customer-information.svg')){
      return require('../../../assets/images/customer-information.svg');
    }
    else if(iconPath.includes('account-information.svg')){
      return require('../../../assets/images/account-information.svg');
    }
    else if(iconPath.includes('additional-contact-information.svg')){
      return require('../../../assets/images/additional-contact-information.svg');
    }
    else if(iconPath.includes('purse-balances.svg')){
      return require('../../../assets/images/purse-balances.svg');
    }
    else if(iconPath.includes('recent-notes.svg')){
      return require('../../../assets/images/recent-notes.svg');
    }
    else if(iconPath.includes('tier-status.svg')){
      return require('../../../assets/images/tier-status.svg');
    }
    else if(iconPath.includes('linked-members.svg')){
      return require('../../../assets/images/linked-members.svg');
    }
    return iconPath;
  }

  const renderTableView = (row: any, rowData: any) => {
    const tableData = data?.tableData?.[row.fetchFrom]
    const isEmpty = !tableData || tableData.length === 0
    const isLinkedMembers = (row.name === 'Linked Members' || row.key === 'linkedMembers')

    return (
      <div>
        <TableContainer className='dashboard-table-container'  sx={{ maxHeight: 350, maxWidth: '100%', overflow: 'auto', boxSizing: 'border-box' }}>
          <Table stickyHeader className={!row.hideToolTip ? 'ellipsis-table' : ''} sx={{ borderCollapse: 'separate', borderSpacing: 0 }}>
            <TableHead>
              <TableRow>
                {row.headers.map((header: string, index: number) => (
                  <TableCell 
                    key={index} 
                    sx={{ 
                      textAlign: 'left', 
                      fontWeight: '500', 
                      color: '#666', 
                      fontSize: '14px',
                      borderBottom: '1px solid #e0e0e0',
                      paddingBottom: '0px'
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {isEmpty && isLinkedMembers ? (
                <TableRow>
                  <TableCell 
                    colSpan={row.headers.length}
                    sx={{ 
                      textAlign: 'center', 
                      fontWeight: '500', 
                      color: '#666', 
                      fontSize: '14px',
                      borderBottom: '1px solid #e0e0e0',
                      paddingTop: '4px',
                    }}
                  >
                    No linked members available
                  </TableCell>
                </TableRow>
              ) : isEmpty ? (
                <TableRow>
                  <TableCell 
                    colSpan={row.headers.length}
                    sx={{ 
                      paddingTop: '12px',
                      paddingBottom: '12px'
                    }}
                  />
                </TableRow>
              ) : (
                tableData.map((element: any, elementIndex: number) => (
                    <TableRow 
                      key={elementIndex}
                      sx={{
                        '&:not(:last-child) td': {
                          borderBottom: '1px solid #e0e0e0'
                        }
                      }}
                    >
                      {row.data.map((cfg: any, i: number) => (
                        <TableCell
                          key={i}
                          onClick={() => openDialog(element, cfg)}
                          sx={{
                            textAlign: 'left',
                            maxWidth: row.hideToolTip && i > 0 ? '100px' : 'auto',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            cursor: cfg.field === 'note' ? 'pointer' : 'default',
                            paddingTop: '3px',
                            paddingBottom: '3px',
                            paddingLeft: '16px',
                            paddingRight: '16px'
                          }}
                          className={row.hideToolTip && i > 0 ? 'restrict-contet' : ''}
                          title={!cfg.hideToolTip ? getFieldValue(element, cfg) : ''}
                        >
                          {!cfg.hyperlink ? (
                            <Typography variant="body-large" className={ i != 0 ? '!font-[500] !text-[14.5px]' : 'data-label' }>{getFieldValue(element, cfg)}</Typography>
                        ) : cfg.redirectToNewTab ? (
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                            <Box
                              component="span"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation()
                                navigate(generateUrl(cfg.redirectTo, element.memberId))
                              }}
                              sx={{
                                color: 'primary.main',
                                textDecoration: 'underline',
                                cursor: 'pointer'
                              }}
                              className="redirect valueEllipses"
                              title="Open in current tab"
                            >
                              <Typography variant="body-large" as="span" className="host-text-font-medium">
                                {getFieldValue(element, cfg).length > 10 
                                  ? getFieldValue(element, cfg).substring(0, 10) + '...' 
                                  : getFieldValue(element, cfg)}
                              </Typography>
                            </Box>
                            <Button 
                              size="icon"
                              iconVariant="standard"
                              iconShape="square"
                              onClick={(e) => {
                                e.stopPropagation()
                                redirectUrl(element.memberId)
                              }}
                              title="Open in new tab"
                              sx={{ padding: '4px' }}
                              className="redirect"
                            >
                              <OpenInNewIcon fontSize="small" />
                            </Button>
                          </Box>
                        ) : (
                          <Box
                            component="span"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation()
                              navigate(generateUrl(cfg.redirectTo, element.memberId))
                            }}
                            sx={{
                              color: 'primary.main',
                              textDecoration: 'underline',
                              cursor: 'pointer'
                            }}
                            className="redirect valueEllipses"
                          >
                            <Typography variant="title-medium" as="span" className='!text-[14px]'>
                              {getFieldValue(element, cfg)}
                            </Typography>
                          </Box>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    )
  }

  const renderSummaryView = (row: any) => {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: 'fit-content', paddingTop: '0px' }}>
        {row.cells.map((element: any, index: number) => (
          <Box 
            key={index} 
            className="content-row"
            sx={{
              paddingTop: index === 0 ? '0px' : '2px',
              paddingBottom: '2px',
              borderBottom: index < row.cells.length ? '1px solid #e0e0e0' : 'none',
              paddingRight: '3%',
              paddingLeft: '2%',
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ flex: '0 0 49%' }}>
                <p className='data-label'>
                  {element.label}
                </p>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: '0 0 51%', justifyContent: 'flex-end' }}>
                <Box className="value valueEllipses" sx={{ pt: '5px', textAlign: 'right' }} title={getFieldValue(data, element)}>
                  <Typography variant="title-medium" className='!text-[14.5px]'>
                    {getFieldValue(data, element)}
                  </Typography>
                </Box>
                <Box 
                  className="copy" 
                  sx={{ 
                    cursor: element.copy && getFieldValue(data, element) !== '-' ? 'pointer' : 'default',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {element.copy && getFieldValue(data, element) !== '-' && (
                    <ContentCopyIcon 
                      fontSize="small" 
                      className="copyValue"
                      sx={{ 
                        color: 'lightblue',
                        cursor: 'pointer',
                        fontSize: '16px'
                      }}
                      onClick={() => copyValue(element, data)}
                    />
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    )
  }

  if (!uicfg || !data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <Typography variant="body-large" className="host-text-font-medium">Loading...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      flexWrap: 'wrap',
      gap: 2, 
      width: '100%', 
      maxWidth: '100%', 
      boxSizing: 'border-box'
    }}>
      {uicfg.map((rowCfg: any[], rowCfgIndex: number) => (
        <Card key={rowCfgIndex} sx={{ 
          flex: '1 1 calc(50% - 8px)', 
          borderRadius: '15px', 
          maxWidth: 'calc(50% - 8px)', 
          boxSizing: 'border-box', 
          minWidth: '300px',
          height: 'fit-content'
        }}>
          {rowCfg.map((row: any, rowIndex: number) => {
            if (!canShow(row)) return null

            return (
              <Box key={rowIndex} sx={{ p: 2, width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden', padding: '0px !important', paddingBottom: '16px !important' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap', padding: '0px !important', margin: '16px' }}>
                  {row.icon && (
                    <Box
                      className={isMdiIcon(row.icon) ? "icon mdi-icon card-title" : "icon"}
                      sx={{
                        width: 40,
                        height: 40,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        borderRadius: isMdiIcon(row.icon) ? '0' : '50%',
                        overflow: 'hidden'
                      }}
                    >
                      {isMdiIcon(row.icon) ? (
                        <i className={`mdi ${row.icon} mdi-36px`} style={{ opacity: 0.6 }}></i>
                      ) : (
                        <img
                          src={getIconUrl(row.icon)}
                          alt={row.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            display: 'block'
                          }}
                          onError={(e) => {
                            // Try alternative paths if first fails
                            const target = e.target as HTMLImageElement
                            const currentSrc = target.src
                            const basePath = row.icon.startsWith('assets/') ? row.icon : `assets/${row.icon}`
                            
                            // Try different path formats
                            if (currentSrc.includes('/src/assets/')) {
                              // Try without /src prefix
                              target.src = currentSrc.replace('/src/assets/', '/assets/')
                            } else if (currentSrc.includes('/assets/')) {
                              // Try with src prefix
                              target.src = currentSrc.replace('/assets/', '/src/assets/')
                            } else if (currentSrc.includes('/src/')) {
                              // Try without /src prefix
                              target.src = currentSrc.replace('/src/', '/')
                            } else {
                              // Last resort: try direct path
                              target.src = `/${basePath}`
                              // If still fails, hide the image
                              setTimeout(() => {
                                if (target.src && !target.complete) {
                                  target.style.display = 'none'
                                }
                              }, 100)
                            }
                          }}
                        />
                      )}
                    </Box>
                  )}
                  <Box 
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1, minWidth: 0 }}
                    onClick={() => {
                      if (row.redirect && isAllowed(row.redirectTo)) {
                        if (row.storeTierFilter) {
                          storeTierFilter(row.storeTierFilter)
                        }
                        navigate(generateUrl(row.redirectTo))
                      }
                    }}
                    style={{
                      cursor: row.redirect && isAllowed(row.redirectTo) ? 'pointer' : 'default'
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                      }}
                    >
                      <Typography
                        variant="title-large"
                        className="font-bold text-truncate card-title"
                      >
                        {row.name || ''}
                      </Typography>

                      {row.redirect && isAllowed(row.redirectTo) && (
                        <Box
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation()
                            if (row.storeTierFilter) {
                              storeTierFilter(row.storeTierFilter)
                            }
                            navigate(generateUrl(row.redirectTo))
                          }}
                          sx={{
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                          className="redirect-arrow"
                        >
                          <ArrowForwardIcon sx={{ fontSize: 24 }} />
                        </Box>
                      )}
                    </Box>


                  </Box>
                  {row.showLinkedMemberToggle && memberIsLinked && (
                    <>
                      <Typography 
                        {...({ variant: "body-medium", className: "toggle-label", sx: { marginRight: '10px' } } as any)}
                      >
                        Show Linked Balances
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 1 }}>
                        <Switch
                          id='showLinkedMemberToggle'
                          color='success'
                          checked={showLinkedMember}
                          onChange={(checked: boolean) => {
                            const isChecked = checked
                            setShowLinkedMember(isChecked)
                            callHandler('toggle', row, { checked: isChecked })
                          }}
                        />
                      </Box>
                    </>
                  )}
                  {canShowMemberEditButton(row.editIcon) && (
                    <Button 
                      size="icon"
                      iconVariant="standard"
                      iconShape="square"
                      onClick={editMemberDetails}
                      className="edit-button"
                      sx={{ fontSize: '20px' }}
                    >
                      <EditIcon fontSize="small" />
                    </Button>
                  )}
                </Box>
                {row.showTableView ? renderTableView(row, data) : renderSummaryView(row)}
              </Box>
            )
          })}
        </Card>
      ))}
      
      {/* Edit Member Dialog */}
      <DialogBox
        open={editDialogOpen}
        onClose={handleEditDialogClose}
        viewType="form"
        header={editDialogConfig?.header}
        config={editDialogConfig?.config}
        handlers={editDialogConfig?.handlers}
        data={editDialogConfig?.data}
        create={editDialogConfig?.create}
      />
      
      {/* Note Dialog */}
      <DialogBox
        open={noteDialogOpen}
        onClose={() => setNoteDialogOpen(false)}
        viewType="alert"
        header={noteDialogData?.header}
        data={{ data: noteDialogData?.data }}
        class="modal-textarea"
      />
    </Box>
  )
}

export default DynamicDashboard
