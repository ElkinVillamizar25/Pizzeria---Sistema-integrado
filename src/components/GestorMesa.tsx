import { useState, useEffect } from 'react';

export interface Mesa {
  id: number;
  numeroMesa: number;
  atendida: boolean;
}

export const GestorMesas = () => {  
  const [mesas, setMesas] = useState<Mesa[]>(() => {
    // Intentamos obtener el string guardado
    const mesasGuardadas = localStorage.getItem('tosca_mesas');
    
    // Si existe, lo convertimos de texto a array con JSON.parse()
    if (mesasGuardadas) {
      try {
        return JSON.parse(mesasGuardadas);
      } catch {
        return [];
      }
    }
    
    // Si es la primera vez que abre la app, iniciamos con array vacío
    return [];
  });


  const [numero, setNumero] = useState<string>('');

  const agregarMesa = () => {
    if (!numero.trim()) {
      alert('Por favor ingresa un número de mesa');
      return;
    }

    const nuevaMesa: Mesa = {
      id: Date.now(),
      numeroMesa: Number(numero),
      atendida: false,
    };

    setMesas([...mesas, nuevaMesa]);
    setNumero('');
  };

  const cambiarEstadoMesa = (idMesa: number) => {
    // 1. Recorremos el array con .map()
    const mesasActualizadas = mesas.map((mesa) => {
      // 2. Si encontramos la mesa con el ID buscado:
      if (mesa.id === idMesa) {
        return {
          ...mesa,               // Copiamos sus propiedades anteriores
          atendida: !mesa.atendida, // Invertimos el valor booleano (true pasa a false y viceversa)
        };
      }
      // 3. Si no es la mesa buscada, la dejamos tal como está
      return mesa;
    });
  
    // 4. Guardamos el nuevo array en el estado
    setMesas(mesasActualizadas);
  };

  const eliminarMesa = (idMesa: number) => {
    // 1. Filtración: Nos quedamos ÚNICAMENTE con las mesas cuyo ID NO coincida con el idMesa que queremos borrar
    const mesasFiltradas = mesas.filter((mesa) => mesa.id !== idMesa);
  
    // 2. Guardamos el nuevo array sin ese elemento
    setMesas(mesasFiltradas);
  };

  useEffect(() => {
    localStorage.setItem('tosca_mesas', JSON.stringify(mesas));
  }, [mesas]);

  
  
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '400px' }}>
      <h2>📋 Control de Mesas</h2>

      {/* Formulario para ingresar el número */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <input
          type="number"
          placeholder="N° de Mesa (ej: 4)"
          value={numero}
          onChange={(e) => setNumero(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', flex: 1 }}
        />
        <button
          onClick={agregarMesa}
          style={{ padding: '8px 16px', backgroundColor: '#0070f3', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Agregar
        </button>
      </div>

      <p style={{color: '#fff' }}><strong >Total de mesas en sistema:</strong> {mesas.length}</p>

      {/* Lista visual de mesas registradas */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {mesas.map((mesa) => (
          <li
          key={mesa.id}
          style={{
            padding: '10px',
            marginBottom: '8px',
            borderRadius: '4px',
            backgroundColor: mesa.atendida ? '#d4edda' : '#fff3cd',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>
            Mesa #{mesa.numeroMesa} - <em>{mesa.atendida ? 'Atendida' : 'Pendiente'}</em>
          </span>
        
          {/* BOTÓN PARA CAMBIAR ESTADO */}
          <button
            onClick={() => cambiarEstadoMesa(mesa.id)}
            style={{
              padding: '4px 8px',
              cursor: 'pointer',
              backgroundColor: mesa.atendida ? '#6c757d' : '#28a745',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
            }}
          >
            {mesa.atendida ? 'Marcar Pendiente' : 'Atender'}
          </button>
          {/* Botón Eliminar */}
    <button
      onClick={() => eliminarMesa(mesa.id)}
      style={{
        padding: '4px 8px',
        cursor: 'pointer',
        backgroundColor: '#dc3545',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
      }}
    >
      🗑️
    </button>
        </li>
        ))}
      </ul>
    </div>
  );
};