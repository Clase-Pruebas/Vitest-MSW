import { http, HttpResponse } from "msw";
import { getApiUrl } from "../utils";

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

export const handlers = [
  http.get(getApiUrl("posts"), () => {
    return HttpResponse.json(mockNotes);
  }),

  http.post(getApiUrl("posts"), async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(
      { id: Date.now(), title: body.title, body: body.body, userId: body.userId },
      { status: 201 }
    );
  }),
];