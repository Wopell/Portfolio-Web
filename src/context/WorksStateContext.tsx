import React, { createContext, useCallback, useContext, useState } from 'react';
import { isWorksUrl, markIntroSeen } from '../lib/entrada';

interface WorksStateContextType {
  isWorksActive: boolean;
  setIsWorksActive: (active: boolean) => void;
}

const WorksStateContext = createContext<WorksStateContextType>({
  isWorksActive: false,
  setIsWorksActive: () => {},
});

export function WorksStateProvider({ children }: { children: React.ReactNode }) {
  // recargando en /works ya se pasó por la intro: la casita tiene que estar
  const [isWorksActive, setActive] = useState(isWorksUrl);
  const setIsWorksActive = useCallback((active: boolean) => {
    if (active) markIntroSeen();
    setActive(active);
  }, []);

  return (
    <WorksStateContext.Provider value={{ isWorksActive, setIsWorksActive }}>
      {children}
    </WorksStateContext.Provider>
  );
}

export function useWorksState() {
  return useContext(WorksStateContext);
}
