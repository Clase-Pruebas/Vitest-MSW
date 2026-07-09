import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NoteWrapper from './components/NoteWrapper'
import { server } from './mocks/server'
import { http, HttpResponse } from 'msw'
import { getApiUrl } from './utils'

describe('Pruebas Notas', () => {

    it('Deberia de Renderizar las 3 notas iniciales que regresa el mock', async () => {
        render(<NoteWrapper />)
        const notes = await screen.findAllByRole('listitem');
        expect(notes).toHaveLength(3);
    })

    it('Deberia de Renderizar el texto "Organiza tus Notas !"', () => {
        render(<NoteWrapper />)
        expect(screen.getByText('Organiza tus Notas !')).toBeInTheDocument()
    })

    it('Deberia de Mostrar los títulos "Estudiar para el examen de Vitest" y "Aprender MSW"', async () => {
        render(<NoteWrapper />)
        expect(await screen.findByText('Estudiar para el examen de Vitest')).toBeInTheDocument()
        expect(await screen.findByText('Aprender MSW')).toBeInTheDocument()
    })

    it('Deberia de Agregar una nueva nota llamada "ideas" y verificar que se haya agregado', async () => {
        render(<NoteWrapper />)

        await screen.findAllByRole('listitem')        
        const input = screen.getByPlaceholderText('¿Qué quieres anotar hoy?')
        const button = screen.getByRole('button', { name: /agregar nota/i })

        await userEvent.type(input, 'ideas')
        await userEvent.click(button)

        expect(await screen.findByText('ideas')).toBeInTheDocument()
    })

    it('Deberia de Mostrar un mensaje de error si el servidor responde 500', async () => {
        server.use(
            http.get(getApiUrl("posts"), () => {
                return new HttpResponse(null, { status: 500 });
            })
        )
        render(<NoteWrapper />)

        const error = await screen.findByText('Error al obtener las notas')
        expect(error).toBeInTheDocument()
    })

    it('Deberia de Mostrar el mensaje "No se encontraron notas" si el servidor regresa un arreglo vacío', async () => {
        server.use(
            http.get(getApiUrl("posts"), () => {
                return HttpResponse.json([]);
            })
        )
        render(<NoteWrapper />)
        const noNotas = await screen.findByText('No se encontraron notas')
        expect(noNotas).toBeInTheDocument()
    })
})
