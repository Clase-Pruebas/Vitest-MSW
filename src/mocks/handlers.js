import { http, HttpResponse } from 'msw'
import { getApiUrl } from '../utils'

export const mockNotes = [
  {
    userId: 1,
    id: 1,
    title: "Comprar café",
    body: "necesitamos más café para la oficina",
  },
  {
    userId: 1,
    id: 2,
    title: "Estudiar para el examen de React",
    body: "repasar hooks, props y estado",
  },
  {
    userId: 1,
    id: 3,
    title: "Aprender MSW",
    body: "practicar mocking de peticiones con vitest",
  },
]

export const handlers = [
  http.get(getApiUrl("posts"), () => {
    return HttpResponse.json(mockNotes)
  }),
  http.post(getApiUrl("posts"), async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      ...body,
      id: Math.floor(Math.random() * 1000) + 4,
    })
  }),
]
