import React, { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMember } from '../../hooks/useMember'

const Redirect: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { populateMember } = useMember()

  useEffect(() => {
    const handleRedirect = async () => {
      if (window.sessionStorage.getItem('embedded') && 
          window.sessionStorage.getItem('lid') && 
          window.sessionStorage.getItem('deeplink')) {
        const lid = window.sessionStorage.getItem('lid')
        const deeplink = window.sessionStorage.getItem('deeplink')

        if (!window.sessionStorage.getItem('token')) {
          window.location.href = `/int-login?lid=${lid}&deeplink=${deeplink}&embedded=true`;
          return;
        }

        const deeplinkMapping: Record<string, string> = {
          affiliates: 'loyalty-id'
        }
        const param = { query: JSON.stringify({ loyaltyId: lid })}
        
        try {
          const memberData = await populateMember(param, 'loyaltyId')
          const memberId = memberData[0]?._id
          
          if (memberId) {
            const mappedDeeplink = deeplinkMapping[deeplink || ''] || deeplink
            navigate(`/account/${memberId}`, { 
              state: { memberInfo: mappedDeeplink, memberId }
            })
          } else {
            console.log(`Member not found with loyaltyID ${lid}, navigating to dashboard.. `)
            navigate('/dashboard')
          }
        } catch (error) {
          console.error('Error loading member:', error)
          navigate('/dashboard')
        }
      } else {
        navigate('/dashboard')
      }
    }

    handleRedirect()
  }, [navigate, populateMember])

  return null
}

export default Redirect

