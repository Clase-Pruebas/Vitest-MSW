import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event' 
import { http, HttpResponse } from 'msw'
import { server } from '../mocks/server'
import { getApiUrl } from '../utils'
import App from '../App'

describe('Examen Vitest', () => {
  it('1. Renderiza las 3 notas iniciales que regresa el mock.', async () => {
    render(<App />)
    const notes = await screen.findAllByTestId('notas')
    expect(notes).toHaveLength(3)
  })

  it('2. Renderiza el texto "Organiza tus Notas !", o sea que aparezca.', async () => {
    render(<App />)
    const title = await screen.findByText('Organiza tus Notas !')
    expect(title).toBeInTheDocument()
  })

  it('3. Los títulos "Estudiar para el examen de React" y "Aprender MSW" deben aparecer.', async () => {
    render(<App />)
    const title1 = await screen.findByText('Estudiar para el examen de React')
    const title2 = await screen.findByText('Aprender MSW')
    expect(title1).toBeInTheDocument()
    expect(title2).toBeInTheDocument()
  })

  it('4. Agrega una nueva nota llamada "ideas" y verifica que se haya agregado.', async () => {
    render(<App />)
    const input = screen.getByPlaceholderText('¿Qué quieres anotar hoy?')
    const button = screen.getByRole('button', { name: 'Agregar Nota' })
    await userEvent.type(input, 'ideas')
    await userEvent.click(button)
    const newNote = await screen.findByText('ideas')
    expect(newNote).toBeInTheDocument()
  })

  it('5. Muestra un mensaje de error si el servidor responde 500', async () => {
    server.use(
      http.get(getApiUrl('posts'), () => {
        return new HttpResponse(null, { status: 500 })
      })
    )
    render(<App />)
    const errorMessage = await screen.findByText('Error al obtener las notas')
    expect(errorMessage).toBeInTheDocument()
  })

  it('6. Muestra "No se encontraron notas" si el servidor regresa un arreglo vacío.', async () => {
    server.use(
      http.get(getApiUrl('posts'), () => {
        return HttpResponse.json([])
      })
    )
    render(<App />)
    const emptyMessage = await screen.findByText('No se encontraron notas')
    expect(emptyMessage).toBeInTheDocument()
  })
})
