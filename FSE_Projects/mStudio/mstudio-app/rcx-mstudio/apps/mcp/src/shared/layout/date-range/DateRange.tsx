import React, { useState, useEffect, useRef } from 'react'
import { Box, DateRangePicker, Button } from '@lm-org/rds'
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material'
import moment, { Moment } from 'moment'
import { useAlert } from '../../../hooks/useAlert'
import { useAuth } from '../../../hooks/useAuth'
import { useUiConfig } from '../../../hooks/useUiConfig'

interface DateRangeProps {
  inputData?: any
  dateRangeDays?: number
  name?: string
  onPopulateData?: (data: { fromDate: any; toDate: any }) => void
  onUpdateTable?: () => void
}

const DateRange: React.FC<DateRangeProps> = ({
  inputData,
  dateRangeDays = 30,
  name,
  onPopulateData,
  onUpdateTable
}) => {
  const [toDate, setToDate] = useState<Date>(moment().endOf('day').toDate())
  const [fromDate, setFromDate] = useState<Date>(
    moment().subtract(dateRangeDays, 'days').startOf('day').toDate()
  )
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    moment().subtract(dateRangeDays, 'days').startOf('day').toDate(),
    moment().endOf('day').toDate()
  ])
  const [maxDays, setMaxDays] = useState<number>(dateRangeDays)
  const [config, setConfig] = useState<any>(null)
  const [maximumDays, setMaximumDays] = useState<number | null>(null)
  const dateInputRef = useRef<HTMLInputElement>(null)

  const { getServerInfo } = useAuth()
  const { getListViewConfig } = useUiConfig()
  const { errorAlert, closeAlert } = useAlert()

  useEffect(() => {
    const initializeDateRange = async () => {
      const processedInputData = inputData || { isCSVDownload: false }

      if (processedInputData.fromDate) {
        const fromDateValue = processedInputData.fromDate instanceof Date 
          ? processedInputData.fromDate 
          : moment(processedInputData.fromDate).toDate()
        setFromDate(fromDateValue)
        setDateRange([fromDateValue, dateRange[1]])
      }
      if (processedInputData.toDate) {
        const toDateValue = processedInputData.toDate instanceof Date 
          ? processedInputData.toDate 
          : moment(processedInputData.toDate).toDate()
        setToDate(toDateValue)
        setDateRange([dateRange[0], toDateValue])
      }

      if (name) {
        try {
          const viewConfig = await getListViewConfig(name)
          setConfig(viewConfig || {})
          setMaximumDays(viewConfig?.maximumDays || null)
        } catch (error) {
          console.error('Error loading list view config:', error)
        }
      }

      await getMaxDays()
    }

    initializeDateRange()
  }, [inputData, name])

  const getMaxDays = async () => {
    const result = await getServerInfo()
    const maxDaysValue = inputData?.isCSVDownload
      ? Number(result?.CSV_MAX_DATE_RANGE_DAYS || 0)
      : Number(result?.MAX_DATE_RANGE_DAYS || 0)
    
    setMaxDays(maximumDays ?? (dateRangeDays || maxDaysValue))
  }

  const alertInvalidDate = (msg: string) => {
    const errorMessage = msg
    const defaultFromDate = moment().subtract(30, 'days').startOf('day').toDate()
    const defaultToDate = moment().endOf('day').toDate()
    setFromDate(defaultFromDate)
    setToDate(defaultToDate)
    setDateRange([defaultFromDate, defaultToDate])
    errorAlert(errorMessage)
  }

  const populateDate = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const target = event.target as HTMLInputElement
    const date = target.value.trim()
    const dates = date.split('-')
    let startDate: Date | null = null
    let endDate: Date | null = null
    let isDateInvalid = false

    if (dates.length > 2) {
      isDateInvalid = true
      return alertInvalidDate('Invalid Date Format')
    }

    dates.forEach((dateStr, i) => {
      if (dateStr) {
        dateStr = dateStr.trim()
        const isValidDate = Date.parse(dateStr)
        if (!isNaN(isValidDate)) {
          if (i === 0) {
            startDate = new Date(dateStr)
          } else {
            endDate = new Date(dateStr)
          }
        } else {
          isDateInvalid = true
          return alertInvalidDate('Invalid Date')
        }
      }
    })

    if (!isDateInvalid) {
      if (startDate !== null && endDate === null) {
        const newEndDate = new Date(startDate)
        newEndDate.setDate(newEndDate.getDate() + maxDays)
        endDate = newEndDate
      } else if (endDate !== null && startDate === null) {
        const newStartDate = new Date(endDate)
        newStartDate.setDate(newStartDate.getDate() - maxDays)
        startDate = newStartDate
      } else if (startDate !== null && endDate !== null) {
        startDate = new Date(startDate)
        endDate = new Date(endDate)
      }

      if (startDate && endDate) {
        const newRange: [Date | null, Date | null] = [startDate, endDate]
        setDateRange(newRange)
        
        // Check if dates are the same as current to avoid unnecessary updates
        if (startDate.getTime() === new Date(fromDate).getTime() && 
            endDate.getTime() === new Date(toDate).getTime()) {
          return
        }
      }
    }
    subscribeDateFilter()
  }

  const subscribeDateFilter = () => {
    const val = dateRange
    if (!val || !val[0] || !val[1]) {
      const errorMessage = 'Please select Date range'
      errorAlert(errorMessage)
      if (onUpdateTable) {
        onUpdateTable()
      }
    } else {
      closeAlert()
      const end = moment(val[1])
      const begin = moment(val[0])
      const days = end.diff(begin, 'days')

      if (days >= 0 && days <= maxDays) {
        setFromDate(val[0])
        setToDate(val[1])
        if (onPopulateData) {
          onPopulateData({ fromDate: begin, toDate: end })
        }
      } else {
        const resetFromDate = new Date(fromDate)
        const resetToDate = new Date(toDate)
        setDateRange([resetFromDate, resetToDate])
        errorAlert('Date range should not exceed ' + maxDays + ' days');
      }
    }
  }

  const handleDateRangeChange = async (newRange: [Date | null, Date | null]) => {
    const [newFrom, newTo] = newRange;

    if (newFrom && fromDate && !moment(newFrom).isSame(fromDate, 'day')) {
      setFromDate(newFrom);
      setToDate(moment().endOf('day').toDate());
      setDateRange([newFrom, null]);
      return;
    }

    setDateRange(newRange);

    if (newFrom && newTo) {
      const newFromDate = moment(newFrom);
      const newToDate = moment(newTo);
      const days = newToDate.diff(newFromDate, 'days') + 1;

      if (days >= 0 && days <= maxDays) {
        setFromDate(newFrom);
        setToDate(newTo);
        onPopulateData?.({ fromDate: newFromDate, toDate: newToDate});
      } else {
        setDateRange([fromDate, toDate]);
        errorAlert(`Date range should not exceed ${maxDays} days`);
        onUpdateTable?.();
      }
    }

    if (!newFrom && !newTo) {
      errorAlert('Please select Date range');
      onUpdateTable?.();
    }
  };


  const handleRangeShift = (direction: 'forward' | 'backward') => {
    const fromMoment = moment(fromDate)
    const toMoment = moment(toDate)
    const days = toMoment.diff(fromMoment, 'days') + 1
    const newFromDate = moment(fromDate)
    const newToDate = moment(toDate)

    if (direction === 'forward') {
      newFromDate.add(days, 'days')
      newToDate.add(days, 'days')
    } else {
      newFromDate.subtract(days, 'days')
      newToDate.subtract(days, 'days')
    }

    const newFromDateObj = newFromDate.toDate()
    const newToDateObj = newToDate.toDate()
    setFromDate(newFromDateObj)
    setToDate(newToDateObj)
    setDateRange([newFromDateObj, newToDateObj])
    
    if (onPopulateData) {
      onPopulateData({ fromDate: newFromDate, toDate: newToDate })
    }
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Button 
        size="icon"
        iconVariant="standard"
        iconShape="square"
        onClick={() => handleRangeShift('backward')}
      >
        <ArrowBackIcon className='mt-[20px]'/>
      </Button>

      <Box onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === 'Tab') {
          const target = e.target as HTMLInputElement
          if (target && target.value) {
            populateDate(e as any)
          }
        }
      }}>
        <DateRangePicker
          label="From and To date"
          value={dateRange}
          onChange={handleDateRangeChange}
          className='mcp-date-range-picker'
        />
      </Box>

      <Button 
        size="icon"
        iconVariant="standard"
        iconShape="square"
        onClick={() => handleRangeShift('forward')}
      >
        <ArrowForwardIcon className='mt-[20px]'/>
      </Button>
    </Box>
  )
}

export default DateRange

