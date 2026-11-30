import { useEffect, useState } from 'react';
import { fetchPersonas } from '../api/chat.js';

export function usePersonas() {
  const [personas, setPersonas] = useState([]);
  const [persona, setPersona] = useState(null);

  useEffect(() => {
    fetchPersonas()
      .then((data) => {
        setPersonas(data.personas);
        setPersona((current) => current ?? data.default);
      })
      .catch(console.error);
  }, []);

  return { personas, persona, setPersona };
}
