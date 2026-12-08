import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Divider } from '@lm-org/rds'
import moment from 'moment'
import DynamicTable from '../../shared/layout/dynamic-table/DynamicTable'
import { useUiConfig } from '../../hooks/useUiConfig'
import { useAuth } from '../../hooks/useAuth'
import { useMember } from '../../hooks/useMember'
import { useAlert } from '../../hooks/useAlert'
import { useMemberAccount } from '../../hooks/useMemberAccount'

interface SearchResultsProps {
  data: any[]
}

const SearchResults: React.FC<SearchResultsProps> = ({ data }) => {
  const [config, setConfig] = useState<any>(null)
  const [message, setMessage] = useState<string>('Please enter any keywords in left pane to see results')
  const [elementData, setElementData] = useState<any[]>([])

  const navigate = useNavigate()
  const { getListViewConfig } = useUiConfig()
  const { getUser } = useAuth()
  const { memberActivity, getMemberProfile } = useMember()
  const { errorAlert } = useAlert()
  const { isAllowed } = useMemberAccount()

  useEffect(() => {
    const initializeComponent = async () => {
      const listConfig = await getListViewConfig('search-results')
      setConfig(listConfig)
      updateSearchResults()
      setMessage('Please enter any keywords in left pane to see results')
    }
    initializeComponent()
  }, [])

  useEffect(() => {
    updateSearchResults()
    setMessage('No members found!')
  }, [data])

  const updateSearchResults = () => {
    setElementData(data)
  }

  const handlers = {
    clickHandler: openAccountSummary
  }

  async function openAccountSummary(memberId: string, element: any): Promise<void> {
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS')
    let loyaltyId = element.lid || element.altLid
    const checkRestrictedMem = config && config.restrictedCheck && config.restrictedCheck.checkRestrictedMem

    if (checkRestrictedMem) {
      let activityParams = Object.assign({}, config.restrictedCheck['activity-template'], {
        memberID: memberId,
        date: currentDate,
        loyaltyID: loyaltyId,
        externalTxnId: config.restrictedCheck.externalTxnIdPrefix + getUser('_id') + '-' + currentDate
      })
      try {
        let activity = await memberActivity(activityParams, 'persist=false')
        if (activity && activity.data && activity.data.canDrilldown === false) {
          let message = activity.data.message || 'Access to the account is not permitted'
          errorAlert(message)
          return
        }
      } catch (error) {
        console.log(error)
        return
      }
    }

    if (loyaltyId) {
      try {
        let params = {
          select: '_id'
        }
        await getMemberProfile(loyaltyId, params)
      } catch (error) {
        console.log(error)
      }
    }

    navigate(`/mcp/account/${memberId}`, { state: { memberInfo: ['account-summary', memberId] } })
  }

  return (
    <Box sx={{ boxShadow: 0 }} className="mat-elevation-z0">
      {config && (
        <DynamicTable
          rows={elementData}
          handlers={handlers}
          config={config}
          tableName="Members"
          emptyMessage={message}
        />
      )}
    </Box>
  )
}

export default SearchResults

