import { useAppDispatch } from '../hooks/useAuth';
import { useEffect, useRef, useState } from 'react';
import Select from 'react-select';
import { setSelectedPromoFolder, setSelectedProgram, setGeneratedSchema } from '../store/slices/authSlice';
import { ApiService } from '../services/APIServices';
import { useSelector } from 'react-redux';

interface Program {
  _id: string;
  name: string;
}
interface ProgramProps {
  programsList: Program[];
}

export default function ProgramSelect({ programsList }: ProgramProps) {
  const dispatch = useAppDispatch();
  const [generatedSchema, setGeneratedSchemaState] = useState<any>(null);
  const [selectedProgram, setSelectedProgramState] = useState<Program | null>(null);
  const hasRun = useRef(false);
  const selectedProgramValue = useSelector((state: any) => state.auth?.selectedProgram);


  useEffect(() => {
    if (!hasRun.current) {
      fetchPrograms();
      hasRun.current = true;
    }
  }, []);

  const fetchPromoFolders = async (programId: string) => {
    if (!programId) return;

    try {
      const data = await ApiService.getPromoRuleFolder(programId);
      if (data.length) {
        dispatch(setSelectedPromoFolder({ name: data[0].name, id: data[0]._id, ...data[0] }));
      }
    } catch (err) {
      console.error('Failed to fetch promo folders', err);
    }
  };

  useEffect(() => {
    if (selectedProgram) {
      fetchPromoFolders(selectedProgram._id);
    }
  }, [selectedProgram]);

  const fetchPrograms = async () => {
    try {
      if (programsList.length > 0) {
        if (selectedProgramValue) {
          const selProgram: Program | undefined = programsList.find(e => e._id == selectedProgramValue);
          if (selProgram) {
            setSelectedProgramState(selProgram);
            fetchPromoFolders(selProgram._id);
            getTreeData(selProgram._id);
          }
        }
        else {
          setSelectedProgramState(programsList[0]); // Set default selected program
          dispatch(setSelectedProgram(programsList[0]._id));
          fetchPromoFolders(programsList[0]._id);
          getTreeData(programsList[0]._id);
        }
      }
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  };

  const handleProgramChange = (selectedOption: { value: string; label: string } | null) => {
    if (!selectedOption) {
      setSelectedProgramState(null);
      dispatch(setSelectedProgram(""));
      return;
    }

    const selectedProgram = programsList.find((p) => p._id === selectedOption.value) || null;
    setSelectedProgramState(selectedProgram);
    getTreeData(selectedOption.value);
    fetchPromoFolders(selectedOption.value);
    dispatch(setSelectedProgram(selectedOption.value));
  };

  const getTreeData = async (programId: string) => {
    try {
      const data: Program[] = await ApiService.generateTree(programId);
      dispatch(setGeneratedSchema(data));
      setGeneratedSchemaState(data);
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  }

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-end justify-end py-4 px-2 border-gray-300 w-full">
        <div className="flex items-center space-x-4 w-full">
          {programsList.length > 0 && (
            <Select
              id="programs"
              name="programs"
              value={selectedProgram ? { value: selectedProgram._id, label: selectedProgram.name } : null}
              onChange={handleProgramChange}
              options={programsList.map((program) => ({
                value: program._id,
                label: program.name,
              }))}
              className="w-full"
              classNamePrefix="react-select"
              placeholder="Select a program..."
              isClearable
              isSearchable
            />
          )}
        </div>
      </div>
    </div>
  );
}
