import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import App from './App';
import { server } from './mocks/server';
import { http, HttpResponse } from 'msw';
import { getApiUrl } from './utils';

describe('App.jsx', () => {
  it('1. Renderiza las 3 notas iniciales que regresa el mock', async () => {
    render(<App />);
    const notes = await screen.findAllByRole('listitem');
    expect(notes).toHaveLength(3);
  });

  it('2. Renderiza el texto "Organiza tus Notas !", o sea que aparezca.', async () => {
    render(<App />);
    expect(screen.getByText('Organiza tus Notas !')).toBeInTheDocument();
  });

  it('3. Los títulos "Estudiar para el examen de Vitest" y "Aprender MSW" deben aparecer.', async () => {
    render(<App />);
    expect(await screen.findByText('Estudiar para el examen de Vitest')).toBeInTheDocument();
    expect(await screen.findByText('Aprender MSW')).toBeInTheDocument();
  });

  it('4. Agrega una nueva nota llamada "ideas" y verifica que se haya agregado.', async () => {
    render(<App />);
    const input = screen.getByTestId('inputNotas');
    const button = screen.getByTestId('botonNotas');

    await userEvent.type(input, 'ideas');
    await userEvent.click(button);

    expect(await screen.findByText('ideas')).toBeInTheDocument();
  });

  it('5. Muestra un mensaje de error si el servidor responde 500', async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    render(<App />);
    expect(await screen.findByText('Error al obtener las notas')).toBeInTheDocument();
  });

  it('6. Muestra "No se encontraron notas" si el servidor regresa un arreglo vacío.', async () => {
    server.use(
      http.get(getApiUrl("posts"), () => {
        return HttpResponse.json([]);
      })
    );
    render(<App />);
    expect(await screen.findByText('No se encontraron notas')).toBeInTheDocument();
  });
});
