import { useContext } from 'react';
import { ProjectContext } from '@/context/projectContextObject';

export function useCurrentProject() {
  return useContext(ProjectContext);
}
