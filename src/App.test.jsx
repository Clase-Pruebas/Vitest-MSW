import { render, screen, waitFor } from '@testing-library/react';
import { getApiUrl } from './utils';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import App from './App';


const mockNotes = [
  {
    userId: 1,
    id: 1,
    title: "Comprar café",
    body: "necesitamos más café para la oficina",
  },
  {
    userId: 1,
    id: 2,
    title: "Estudiar para el examen de Vitest", 
    body: "repasar hooks, props y estado",
  },
  {
    userId: 1,
    id: 3,
    title: "Aprender MSW",
    body: "practicar mocking de peticiones con vitest",
  },
];


const server = setupServer(
  http.get(getApiUrl("posts"), () => {
    return HttpResponse.json(mockNotes);
  })
);

// Ciclo de vida del servidor de pruebas
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Pruebas en <App />', () => {

  it('1. Renderiza las 3 notas iniciales que regresa el mock', async () => {
    render(<App />);
    // Esperamos a que aparezcan los títulos de las 3 notas en la pantalla
    expect(await screen.findByText('Comprar café')).toBeInTheDocument();
    expect(await screen.findByText(/Estudiar para el examen/i)).toBeInTheDocument();
    expect(await screen.findByText('Aprender MSW')).toBeInTheDocument();
  });

  it('2. Renderiza el texto "Organiza tus Notas !"', async () => {
    render(<App />);
    const headerTitle = await screen.findByText('Organiza tus Notas !');
    expect(headerTitle).toBeInTheDocument();
  });

  it('3. Los títulos "Estudiar para el examen de Vitest" y "Aprender MSW" deben aparecer', async () => {
    render(<App />);
    // Buscamos los títulos (ajustado a Vitest basado en tu mock data)
    expect(await screen.findByText('Estudiar para el examen de Vitest')).toBeInTheDocument();
    expect(await screen.findByText('Aprender MSW')).toBeInTheDocument();
  });

  it('4. Agrega una nueva nota llamada "ideas" y verifica que se haya agregado', async () => {
    render(<App />);
    const user = userEvent.setup();
    
    // ATENCIÓN: Ajusta 'textbox' o el 'placeholder' según tu input real en App.jsx
    const input = await screen.findByRole('textbox'); 
    const button = await screen.findByRole('button', { name: /agregar|guardar/i }); 

    await user.type(input, 'ideas');
    await user.click(button);

    // Verifica que la nueva nota se haya agregado al DOM
    expect(await screen.findByText('ideas')).toBeInTheDocument();
  });

  it('5. Muestra un mensaje de error si el servidor responde 500', async () => {
    // Sobrescribimos el comportamiento del servidor solo para esta prueba
    server.use(
      http.get(getApiUrl("posts"), () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    render(<App />);
    
    // ATENCIÓN: Ajusta el texto "Error" al mensaje exacto que tu App muestra cuando falla
    const errorMessage = await screen.findByText(/error/i);
    expect(errorMessage).toBeInTheDocument();
  });

  it('6. Muestra "No se encontraron notas" si el servidor regresa un arreglo vacío', async () => {
    // Sobrescribimos el comportamiento para regresar un JSON vacío
    server.use(
      http.get(getApiUrl("posts"), () => {
        return HttpResponse.json([]);
      })
    );

    render(<App />);
    
    const emptyMessage = await screen.findByText('No se encontraron notas');
    expect(emptyMessage).toBeInTheDocument();
  });

});