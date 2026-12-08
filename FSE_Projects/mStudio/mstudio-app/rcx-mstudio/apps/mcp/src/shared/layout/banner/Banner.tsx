import React, { useState, useEffect } from 'react'
import { Box, Typography } from '@lm-org/rds'
import {
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import moment from 'moment'
import { useAlert } from '../../../hooks/useAlert'
import { useAuth } from '../../../hooks/useAuth'
import { useMember } from '../../../hooks/useMember'
import { useUiConfig } from '../../../hooks/useUiConfig'

interface BannerProps {
  memberId?: string
  name?: string
}

const Banner: React.FC<BannerProps> = ({ memberId, name }) => {
  const [fontColor, setFontColor] = useState<string>('')
  const [bgColor, setBgColor] = useState<string>('')
  const [content, setContent] = useState<any>('')
  const [panelOpenState, setPanelOpenState] = useState<boolean>(true)
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [memberAlert, setMemberAlert] = useState<any>(null)
  const [template, setTemplate] = useState<any>(null)
  const [type, setType] = useState<string>('')
  const [checked, setChecked] = useState<boolean>(true)
  const [title, setTitle] = useState<string>('')
  const [isAllowed, setIsAllowed] = useState<boolean>(false)

  const { getUser, getServerInfo, fetchMemberAlert } = useAuth()
  const { memberActivity } = useMember()
  const { getBannerTemplate } = useUiConfig()
  const { errorAlert } = useAlert()

  useEffect(() => {
    const initializeBanner = async () => {
      try {
        const bannerTemplate = await getBannerTemplate()
        setTemplate(bannerTemplate)
      } catch (error) {
        console.error('Error loading banner template:', error)
      }

      const sinfo = getServerInfo()
      if (sinfo && sinfo.MEMBER_ALERT === 'true') {
        await fetchActivity()
      }
    }

    initializeBanner()
  }, [memberId, name])

  const fetchActivity = async () => {
    const currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm:ss.SSS')
    const activity = {
      ...template,
      date: currentDate,
      value: 0,
      memberID: memberId,
      couponCode: name,
      externalTxnId: 'mcpMemberAlert-' + getUser('_id') + '-' + currentDate
    }

    try {
      const status = await memberActivity(activity, 'persist=false')
      const alert = status?.data?.memberAlert
      setMemberAlert(alert)

      if (alert) {
        setType(alert.type)
        if (alert.type === 'text') {
          setTitle(alert.title || 'Member Alert')
          setContent(alert.content || '')
          setFontColor(alert.fontColor)
          setBgColor(alert.bgColor)
        } else if (alert.type === 'html') {
          setTitle(alert.title || 'Member Alert')
          setContent(alert.content)
          setFontColor(alert.fontColor)
          setBgColor(alert.bgColor)
        }
      }
    } catch (error: any) {
      setErrorMessage(error.errorMessage || 'Unable to process Activity')
      errorAlert(error.errorMessage || 'Unable to process Activity')
    }
  }

  const getMemberAlertStatus = async () => {
    const allowed = await fetchMemberAlert()
    setIsAllowed(allowed === 'true')
  }

  useEffect(() => {
    getMemberAlertStatus()
  }, [])

  if (!isAllowed || !memberAlert) {
    return null
  }

  return (
    <Box sx={{ p: 1 }}>
      <Accordion
        expanded={panelOpenState}
        onChange={() => setPanelOpenState(!panelOpenState)}
        sx={{
          border: '1px solid #c9e3ff',
          borderRadius: '5px',
          boxShadow: 'none !important',
          '& .MuiAccordionSummary-root': {
            height: '30px !important',
            minHeight: '30px !important',
            fontWeight: 500
          },
          '& .MuiAccordionDetails-root': {
            p: 2
          }
        }}
        style={{ backgroundColor: bgColor }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          style={{ color: fontColor }}
        >
          <Typography variant="title-large" className="font-medium">{title}</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ color: fontColor }}>
          {type === 'text' ? (
            <Box sx={{ whiteSpace: 'pre-wrap' }}>
              <Typography variant="body-medium" className="font-normal">
                {content}
              </Typography>
            </Box>
          ) : type === 'html' ? (
            <Box
              sx={{ whiteSpace: 'pre-wrap', color: fontColor }}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : null}
        </AccordionDetails>
      </Accordion>
    </Box>
  )
}

export default Banner

