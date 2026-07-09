
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from './mocks/server'
import { getApiUrl } from './utils'
import App from './App'

describe('Pruebas del Segundo Parcial', () => {

  it('Debe mostrar las tres notas iniciales', async () => {
    render(<App />)

    expect(await screen.findAllByTestId('notas')).toHaveLength(3)
  })

  it('Debe visualizar el título principal', async () => {
    render(<App />)

    expect(
      await screen.findByText('Organiza tus Notas !')
    ).toBeInTheDocument()
  })

  it('Debe contener las notas principales', async () => {
    render(<App />)

    expect(
      await screen.findByText('Estudiar para el examen de React')
    ).toBeInTheDocument()

    expect(
      await screen.findByText('Aprender MSW')
    ).toBeInTheDocument()
  })

  it('Debe permitir crear una nueva nota', async () => {
    render(<App />)

    const campoTexto = screen.getByPlaceholderText('¿Qué quieres anotar hoy?')
    const btnAgregar = screen.getByRole('button', {
      name: /Agregar Nota/i
    })

    await userEvent.type(campoTexto, 'ideas')
    await userEvent.click(btnAgregar)

    expect(await screen.findByText('ideas')).toBeInTheDocument()
  })

  it('Debe mostrar un error cuando el servidor responde con 500', async () => {
    server.use(
      http.get(getApiUrl('posts'), () => new HttpResponse(null, { status: 500 }))
    )

    render(<App />)

    expect(
      await screen.findByText('Error al obtener las notas')
    ).toBeInTheDocument()
  })

  it('Debe indicar que no existen notas cuando la respuesta está vacía', async () => {
    server.use(
      http.get(getApiUrl('posts'), () => HttpResponse.json([]))
    )

    render(<App />)

    expect(
      await screen.findByText('No se encontraron notas')
    ).toBeInTheDocument()
  })

})
