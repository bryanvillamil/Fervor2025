import { useState } from 'react';
import { useForm } from '@/hooks/useForm';
import { getUser, setUser } from '@/lib/userLocal';

// Estado común de los formularios con datos de la persona.
// Prellena desde el último envío en este dispositivo, pero nunca reutiliza su id:
// en /cuentanos registro_id siempre va null.
export const usePersonaForm = (extra = {}) => {
  const saved = getUser();
  const [formData, handleInputChange, reset] = useForm({
    nombre: saved?.nombre || '',
    telefono: saved?.telefono || '',
    distrito: saved?.distrito || '',
    congregacion: saved?.congregacion || '',
    ...extra,
  });
  const [sending, setSending] = useState(false);

  const submit = async (onSubmit, payload) => {
    if (sending) return false;
    setSending(true);
    try {
      const ok = await onSubmit({ ...payload, registroId: null });
      if (ok) {
        setUser({
          id: String(payload.telefono).trim(),
          nombre: String(payload.nombre).trim(),
          telefono: String(payload.telefono).trim(),
          distrito: payload.distrito || '',
          congregacion: payload.congregacion || '',
        });
        reset();
      }
      return ok;
    } finally {
      setSending(false);
    }
  };

  return { formData, handleInputChange, sending, submit };
};
