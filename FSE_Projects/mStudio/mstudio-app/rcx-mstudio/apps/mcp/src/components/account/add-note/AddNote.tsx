import React, { useState, useCallback } from 'react';
import {
  Box,
  Button,
  TextField,
  Divider
} from '@lm-org/rds';
import { useAlert, useMember } from '@/hooks';

interface AddNoteProps {
  currentMember?: string;
  handlers?: any;
  onClose?: () => void;
}

const AddNote: React.FC<AddNoteProps> = ({ currentMember, handlers, onClose }) => {
  const [serviceNote, setServiceNote] = useState<string>('');
  const { successAlert, errorAlert } = useAlert();
  const { addNote } = useMember();

  const closeSideNav = useCallback(() => {
    onClose?.();
  }, [onClose]);

  const saveNote = useCallback(async () => {
    const noteParams = {
      note: serviceNote,
      memberId: currentMember,
    };

    try {
      await addNote(noteParams);
      await handlers?.populateNotes?.();
      successAlert('Added Note Successfully', 'Dismiss');
    } catch (error: any) {
      const errorMsg = error.errorMessage || 'Unable to Add Note';
      errorAlert(errorMsg);
    } finally {
      onClose?.();
    }
  }, [serviceNote, currentMember, addNote, successAlert, errorAlert, onClose]);

  return (
    <>
  <Divider />
      {/* Form Content */}
      <Box sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <TextField
          id="txtEnterNote"
          fullWidth
          label="Enter Note"
          multiline
          rows={16}
          value={serviceNote}
          onChange={(e) => setServiceNote(e.target.value)}
          inputProps={{
            maxLength: 1000,
            style: {
              overflow: 'auto',
              lineHeight: '1.5',
            },
          }}
          helperText={`${serviceNote?.length || 0}/1000`}
          FormHelperTextProps={{ sx: { textAlign: 'right' } }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
          <Button onClick={closeSideNav} variant="text">
            Cancel
          </Button>
          <Button
            onClick={saveNote}
            type="submit"
            disabled={!serviceNote.length}
            variant="filled"
            color="primary"
          >
            Submit
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default AddNote;
