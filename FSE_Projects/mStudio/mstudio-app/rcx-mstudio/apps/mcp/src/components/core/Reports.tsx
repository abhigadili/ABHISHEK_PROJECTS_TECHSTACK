import React, { useEffect, useRef } from 'react'
import { Box } from '@lm-org/rds'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useReport } from '../../hooks/useReport'
import { useAlert } from '../../hooks/useAlert'
import * as pbi from 'powerbi-client'

const Reports: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { fetchTokenInfo } = useReport()
  const { errorAlert } = useAlert()
  const powerbiContainerRef = useRef<HTMLDivElement>(null)
  const powerbiRef = useRef<any>(null)
  const routeSubscriberRef = useRef<any>(null)

  useEffect(() => {
    powerbiRef.current = new pbi.service.Service(pbi.factories.hpmFactory, pbi.factories.wpmpFactory, pbi.factories.routerFactory)
    
    if (powerbiContainerRef.current) {
      powerbiRef.current.reset(powerbiContainerRef.current)
    }

    const entityId = searchParams.get('entityId')
    const entityType = searchParams.get('entityType')
    const workspaceId = searchParams.get('workspaceId')

    if (entityId && entityType && workspaceId) {
      getTokenAndShowReport({ entityId, entityType, workspaceId })
    } else {
      navigate('/dashboard')
    }

    return () => {
      if (routeSubscriberRef.current) {
        routeSubscriberRef.current.unsubscribe()
      }
    }
  }, [searchParams])

  const getTokenAndShowReport = async (params: any) => {
    try {
      const tokenInfo = await fetchTokenInfo(params)
      showReport(tokenInfo)
    } catch (err) {
      console.log(err)
      errorAlert('Error while fetching report details')
      navigate('/dashboard')
    }
  }

  const showReport = (tokenInfo: any) => {
    if (!powerbiContainerRef.current || !powerbiRef.current) return

    const config = {
      type: tokenInfo.type,
      tokenType: pbi.models.TokenType.Embed,
      accessToken: tokenInfo.EmbedToken.token,
      embedUrl: tokenInfo.embedUrl,
      id: tokenInfo.id,
      pageView: 'fitToWidth',
      settings: {
        filterPaneEnabled: true,
        navContentPaneEnabled: true,
      }
    }

    const report = powerbiRef.current.embed(powerbiContainerRef.current, config)
    report.off('loaded')
    report.on('loaded', function () {
      console.log('Loaded')
    })
  }

  return (
    <Box sx={{ width: '100%', height: '98vh', overflow: 'auto' }}>
      <div id="powerbiContainer" ref={powerbiContainerRef} style={{ width: '100%', height: '98%' }}></div>
    </Box>
  )
}

export default Reports

