import React, { useState } from 'react'
import {
  Dialog,
  Button,
  Divider,
  Box,
  Typography
} from '@lm-org/rds'

interface DownloadCsvDialogProps {
  open: boolean
  onClose: (result: any) => void
}

const DownloadCsvDialog: React.FC<DownloadCsvDialogProps> = ({ open, onClose }) => {
  const [selectedDownloadOption, setSelectedDownloadOption] = useState<number>(1)

  const downloadOptions = [
    { name: 'Last 1 month', value: 1 },
    { name: 'Last 3 months', value: 3 },
    { name: 'Last 6 months', value: 6 }
  ]

  const getDateObject = () => {
    const toDate = new Date()
    const fromDate = new Date()
    fromDate.setMonth(fromDate.getMonth() - selectedDownloadOption)
    return {
      fromDate,
      toDate
    }
  }

  const handleDownload = () => {
    onClose(getDateObject())
  }

  const handleCancel = () => {
    onClose(false)
  }

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      title="Download CSV"
    >
      <Divider />
        <Box component="fieldset" sx={{ border: 'none', padding: 0, margin: 0 }}>
          <Box sx={{ mb: '17px' }}>
            <Typography variant="body-medium" className="font-medium">
              Please select how far back you'd like to download:
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 1
            }}
          >
            {downloadOptions.map((option) => (
              <Box
                key={option.value}
                onClick={() => setSelectedDownloadOption(option.value)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  margin: '5px',
                  gap: 1
                }}
              >
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: '2px solid',
                    borderColor: selectedDownloadOption === option.value ? 'primary.main' : 'grey.400',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {selectedDownloadOption === option.value && (
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: 'primary.main'
                      }}
                    />
                  )}
                </Box>
                <Typography variant="body-medium">
                  {option.name}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', gap: 1 }}>
        <Button onClick={handleDownload} variant="filled" color="primary">
          Download
        </Button>
        <Button onClick={handleCancel} variant="outlined" color="primary" style={{ border: '1px solid #A8C4E5', background: '#EFF6FF' }}>
          Cancel
        </Button>
      </Box>
    </Dialog>
  )
}

export default DownloadCsvDialog

